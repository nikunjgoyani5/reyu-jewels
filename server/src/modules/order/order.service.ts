import mongoose from "mongoose";
import User from "../../models/User.model";
import Inquiry from "../../models/Inquiry.model";
import { Sale, ISale } from "../../models/Order.model";
import Diamond from "../../models/Diamond.model";
import Profile from "../../models/Profile.model";
import { SaleStatus , InquiryItemStatus , AvailabilityStatus } from "../../models/constant";
import { AppError } from "../../utils/appError";
import { HTTP_STATUS, ErrorCode } from "../../constants/index";
import logger from "../../utils/logger";
import { CreateOrderFromInquiryInput, OrderListQueryInput } from "./order.validation";
import config from "../../config/env";
import { nodeEnvEnums } from "../../constants/enums";
import { applyCommonMemoryFilters } from "../../utils/filterUtils";
import { sendOrderDetailsEmail } from "../../utils/mail";

export interface OrderPagination {
    page: number;
    limit: number;
}

export interface OrderSort {
    sortBy?: string;
    sortOrder?: "asc" | "desc";
}

export interface OrderFilters {
    startDate?: string;
    endDate?: string;
    customerName?: string;
}

interface PopulatedProfile {
  _id: mongoose.Types.ObjectId;
  email?: string;
  fullName?: string;
  companyName?: string;
}

interface PopulatedClient {
  _id: mongoose.Types.ObjectId;
  profileId?: PopulatedProfile;
}

export class OrderService {
    static async createOrderFromInquiry(input: CreateOrderFromInquiryInput) {
        const { inquiryId, selectedItems } = input;

        let session: mongoose.ClientSession | undefined;
        if (config.nodeEnv === nodeEnvEnums.PRODUCTION) {
        session = await mongoose.startSession();
        session.startTransaction();
        }

        logger.info(`Placing order from inquiry ${inquiryId}`);

        // 1. Find inquiry
        const inquiry = session
        ? await Inquiry.findById(inquiryId).session(session)
        : await Inquiry.findById(inquiryId);

        if (!inquiry) {
        throw new AppError("Inquiry not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
        }

        const items = inquiry.items as typeof inquiry.items;

        // Only non-ordered diamonds can be processed
        const orderableIds = items
        .filter(item => item.status !== InquiryItemStatus.ORDERED)
        .map(item => item.diamondId.toString());

        if (orderableIds.length === 0) {
        throw new AppError(
            "No diamonds available for ordering",
            HTTP_STATUS.BAD_REQUEST,
            ErrorCode.BAD_REQUEST
        );
        }

        // 2. Prepare sold items
        let soldItemsData: Array<{
        diamondId: string;
        quantity: number;
        pricePerCarat?: number;
        finalPrice?: number;
        }> = [];

        if (!selectedItems || selectedItems.length === 0) {
        // Take all orderable diamonds
        const diamonds = session
            ? await Diamond.find({ _id: { $in: orderableIds } }).session(session)
            : await Diamond.find({ _id: { $in: orderableIds } });

        soldItemsData = diamonds.map(d => ({
            diamondId: d._id.toString(),
            quantity: 1,
            pricePerCarat: d.data.pricePerCt || 0,
            finalPrice: d.data.totalPrice || 0
        }));
        } else {
        const selectedDiamondIds = selectedItems.map(item => item.diamondId);

        for (const id of selectedDiamondIds) {
            if (!orderableIds.includes(id)) {
            throw new AppError(
                `Diamond ${id} is already ordered or not in inquiry`,
                HTTP_STATUS.BAD_REQUEST,
                ErrorCode.BAD_REQUEST
            );
            }
        }

        const diamonds = session
            ? await Diamond.find({ _id: { $in: selectedDiamondIds } }).session(session)
            : await Diamond.find({ _id: { $in: selectedDiamondIds } });

        const diamondMap = new Map(diamonds.map(d => [d._id.toString(), d]));

        soldItemsData = selectedItems.map(item => {
            const diamond = diamondMap.get(item.diamondId);
            if (!diamond) {
            throw new AppError(
                `Diamond ${item.diamondId} not found`,
                HTTP_STATUS.NOT_FOUND,
                ErrorCode.NOT_FOUND
            );
            }

            if ([AvailabilityStatus.AVAILABLE, AvailabilityStatus.SOLD].includes(diamond.data.availabilityStatus)) {
            throw new AppError(
                `Diamond ${diamond.data.stoneId || item.diamondId} is '${diamond.data.availabilityStatus}'. Move it to On-Hold first.`,
                HTTP_STATUS.BAD_REQUEST,
                ErrorCode.BAD_REQUEST
            );
            }

            const pricePerCarat = diamond.data.pricePerCt || 0;
            const unitPrice = diamond.data.totalPrice || pricePerCarat * (diamond.data.carat || 0);
            const finalPrice = unitPrice * item.quantity;

            return {
            ...item,
            pricePerCarat,
            finalPrice
            };
        });
        }

        const soldDiamondIds = soldItemsData.map(i => i.diamondId);

        // 3. Update diamond status → SOLD
        await Diamond.updateMany(
        { _id: { $in: soldDiamondIds } },
        { $set: { "data.availabilityStatus": AvailabilityStatus.SOLD } },
        { session }
        );

        // 4. Create Sale
        const totalAmount = soldItemsData.reduce((sum, item) => sum + (item.finalPrice || 0), 0);

        const saleDoc = new Sale({
        items: soldItemsData.map(item => ({
            diamond: new mongoose.Types.ObjectId(item.diamondId),
            quantity: item.quantity,
            pricePerCarat: item.pricePerCarat,
            finalPrice: item.finalPrice
        })),
        totalAmount,
        client: inquiry.clientId,
        inquiry: inquiry._id,
        soldAt: new Date(),
        status: SaleStatus.CONFIRMED
        });

        const sale = session ? await saleDoc.save({ session }) : await saleDoc.save();

        // 5. Mark inquiry items as ORDERED
        for (const item of items) {
        if (soldDiamondIds.includes(item.diamondId.toString())) {
            item.status = InquiryItemStatus.ORDERED;
            item.updatedAt = new Date();
        }
        }

        if (session) {
        await inquiry.save({ session });
        await session.commitTransaction();
        session.endSession();
        } else {
        await inquiry.save();
        }

        logger.info(`Marked ${soldDiamondIds.length} diamonds as ORDERED in inquiry ${inquiryId}`);

        // 6. Send email to client
        const populatedSale = await Sale.findById(sale._id)
        .populate<{ client: PopulatedClient }>({ path: "client", populate: { path: "profileId" } })
        .populate("items.diamond")
        .lean();

        const clientEmail = populatedSale?.client?.profileId?.email;
        if (clientEmail) {
        await sendOrderDetailsEmail(clientEmail, populatedSale);
        }

        return sale;
    }
    static async getOrders(
        filters: OrderFilters & {
            search?: string;
            minAmount?: number;
            maxAmount?: number;
            minDiamonds?: number;
            maxDiamonds?: number;
        },
        pagination: OrderPagination,
        sort: OrderSort
    ): Promise<{
        orders: any[];
        total: number;
        stats: {
            totalOrders: number;
            totalRevenue: number;
            totalDiamonds: number;
            disputedCount: number;
            confirmedCount: number;
            cancelledCount: number;
        };
    }> {

        const { page = 1, limit = 10 } = pagination;
        const { sortBy = "createdAt", sortOrder = "desc" } = sort;

        const {
            search,
            customerName,
            startDate,
            endDate,
            minAmount,
            maxAmount,
            minDiamonds,
            maxDiamonds
        } = filters;

        const skip = (page - 1) * limit;

        const queryFilters: any = {};

        /* ================= DATE FILTER ================= */

        if (startDate || endDate) {
            queryFilters.soldAt = {};

            if (startDate) {
                const start = new Date(startDate);
                start.setHours(0, 0, 0, 0);
                queryFilters.soldAt.$gte = start;
            }

            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999); // 🔥 FIX
                queryFilters.soldAt.$lte = end;
            }
        }
        /* ================= SEARCH ================= */

        if (search) {
            const regex = new RegExp(search, "i");

            if (mongoose.Types.ObjectId.isValid(search)) {
                queryFilters.$or = [
                    { _id: new mongoose.Types.ObjectId(search) },
                    { orderId: regex }
                ];
            } else {
                queryFilters.orderId = regex;
            }
        }

        /* ================= CUSTOMER SEARCH ================= */

        if (customerName) {
            const nameRegex = new RegExp(customerName, "i");

            const profiles = await Profile.find({
                $or: [
                    { fullName: nameRegex },
                    { companyName: nameRegex }
                ]
            }).select("_id");

            const profileIds = profiles.map(p => p._id);

            const users = await User.find({
                profileId: { $in: profileIds }
            }).select("_id");

            const userIds = users.map(u => u._id);

            queryFilters.client = { $in: userIds };
        }

        /* ================= AMOUNT FILTER ================= */

        if (minAmount !== undefined || maxAmount !== undefined) {
            queryFilters.totalAmount = {};

            if (minAmount !== undefined)
                queryFilters.totalAmount.$gte = minAmount;

            if (maxAmount !== undefined)
                queryFilters.totalAmount.$lte = maxAmount;
        }

        /* ================= DIAMOND FILTER ================= */

        if (minDiamonds !== undefined || maxDiamonds !== undefined) {
            if (minDiamonds !== undefined && maxDiamonds !== undefined) {
                queryFilters.$expr = {
                    $and: [
                        { $gte: [{ $size: "$items" }, minDiamonds] },
                        { $lte: [{ $size: "$items" }, maxDiamonds] }
                    ]
                };
            } else if (minDiamonds !== undefined) {
                queryFilters.$expr = {
                    $gte: [{ $size: "$items" }, minDiamonds]
                };
            } else if (maxDiamonds !== undefined) {
                queryFilters.$expr = {
                    $lte: [{ $size: "$items" }, maxDiamonds]
                };
            }
        }

        /* ================= FETCH ORDERS ================= */

        const orders = await Sale.find(queryFilters)
            .sort({ [sortBy]: sortOrder === "asc" ? 1 : -1 })
            .skip(skip)
            .limit(limit)
            .populate({
                path: "client",
                populate: { path: "profileId" }
            })
            .populate("items.diamond")
            .populate("inquiry")
            .lean();

        const total = await Sale.countDocuments(queryFilters);

        /* ================= DASHBOARD STATS ================= */

        const statsAggregation = await Sale.aggregate([
            { $match: queryFilters },
            {
                $group: {
                    _id: null,

                    totalOrders: { $sum: 1 },

                    totalRevenue: {
                        $sum: { $round: ["$totalAmount", 2] }
                    },

                    totalDiamonds: {
                        $sum: {
                            $sum: "$items.quantity"
                        }
                    },

                    disputedCount: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", SaleStatus.DISPUTED] },
                                1,
                                0
                            ]
                        }
                    },

                    confirmedCount: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", SaleStatus.CONFIRMED] },
                                1,
                                0
                            ]
                        }
                    },

                    cancelledCount: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", SaleStatus.CANCELLED] },
                                1,
                                0
                            ]
                        }
                    }
                }
            }
        ]);

        const statsRaw = statsAggregation[0];

        const stats = statsRaw
            ? {
                totalOrders: statsRaw.totalOrders,
                totalRevenue: statsRaw.totalRevenue,
                totalDiamonds: statsRaw.totalDiamonds,
                disputedCount: statsRaw.disputedCount,
                confirmedCount: statsRaw.confirmedCount,
                cancelledCount: statsRaw.cancelledCount
            }
            : {
                totalOrders: 0,
                totalRevenue: 0,
                totalDiamonds: 0,
                disputedCount: 0,
                confirmedCount: 0,
                cancelledCount: 0
            };

        /* ================= FORMAT RESPONSE ================= */

        const formattedOrders = orders.map((order: any) => {

            const customer =
                order.client?.profileId?.fullName || "N/A";

            const company =
                order.client?.profileId?.companyName || "N/A";

            return {
                ...order,
                customerName: customer,
                companyName: company
            };
        });

        return {
            orders: formattedOrders,
            total,
            stats
        };
    }

    static async uploadInvoice(orderId: string, invoiceUrl: string) {
        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            throw new AppError("Invalid Order ID format", HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
        }

        const sale = await Sale.findByIdAndUpdate(
            orderId,
            { invoiceFile: invoiceUrl },
            { new: true }
        );

        if (!sale) {
            throw new AppError("Order not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
        }

        logger.info(`Invoice uploaded successfully for order ${orderId}`);
        return sale;
    }

    static async updateInvoice(orderId: string, newInvoiceUrl: string) {
        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            throw new AppError("Invalid Order ID format", HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
        }

        const sale = await Sale.findById(orderId);

        if (!sale) {
            throw new AppError("Order not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
        }

        // Delete the old invoice from Cloudinary
        if (sale.invoiceFile) {
            // Re-importing inside or ensuring it's available. Assuming deleteFromCloudinary is available globally or imported at top
            try {
                // Invoices are typically PDFs, so resourceType "raw" is often safest. If it's an image, "image" works. 
                // Our generic delete function will attempt to parse it. Passing "raw" as it's common for documents, but fallback might be needed.
                const { deleteFromCloudinary } = await import("../../utils/cloudinary");
                await deleteFromCloudinary(sale.invoiceFile, "raw");
                // if it fails because it's an image, we can try with "image". But usually, Cloudinary destroy might figure it out, or we should standardise.
                logger.info(`Old invoice removed from Cloudinary for order ${orderId}`);
            } catch (error) {
                logger.warn(`Failed to delete old invoice from Cloudinary for order ${orderId}`, error);
            }
        }

        sale.invoiceFile = newInvoiceUrl;
        await sale.save();

        logger.info(`Invoice updated successfully for order ${orderId}`);
        return sale;
    }

    /* ==============================
    USER ORDER HISTORY
    ================================ */

    static async getUserOrders(userId: string, query: OrderListQueryInput) {
        const { page = 1, limit = 10 } = query;
        const skip = (page - 1) * limit;

        const filters: any = {
            client: userId
        };

        // Populate client with proper types
        const orders = await Sale.find(filters)
            .sort({ soldAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate<{ client: PopulatedClient }>({
                path: "client",
                select: "username profileId",
                populate: {
                    path: "profileId",
                    select: "fullName email"
                }
            })
            .populate({
                path: "items.diamond",
                select: "data.stoneId data.shape data.carat data.whiteColor data.clarity data.totalPrice data.video"
            })
            .populate("inquiry")
            .lean();

        const total = await Sale.countDocuments(filters);

        return {
            orders,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        };
    }


    /* ==============================
    USER ORDER DETAIL
    ================================ */

    static async getUserOrderById(userId: string, orderIdentifier: string) {
        let filter: any = {
            client: userId
        };

        // Check if it is Mongo ObjectId
        if (mongoose.Types.ObjectId.isValid(orderIdentifier)) {
            filter.$or = [
                { _id: orderIdentifier },
                { orderId: orderIdentifier }
            ];
        } else {
            filter.orderId = orderIdentifier;
        }

        // Populate client with proper types
        const order = await Sale.findOne(filter)
            .populate<{ client: PopulatedClient }>({
                path: "client",
                select: "username profileId",
                populate: {
                    path: "profileId",
                    select: "fullName email"
                }
            })
            .populate("items.diamond")
            .populate("inquiry");

        if (!order) {
            throw new AppError(
                "Order not found",
                HTTP_STATUS.NOT_FOUND,
                ErrorCode.NOT_FOUND
            );
        }

        return order;
    }

    /* ==============================
    ADMIN ORDER DETAIL
    ================================ */
    static async getOrderById(orderId: string) {
        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            throw new AppError("Invalid Order ID format", HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
        }

        const order = await Sale.findById(orderId)
            .populate({
                path: "client",
                populate: { path: "profileId" }
            })
            .populate("items.diamond")
            .populate("inquiry");

        if (!order) {
            throw new AppError("Order not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
        }

        return order;
    }
    static async raiseIssue(userId: string, orderId: string, message: string) {
        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            throw new AppError("Invalid Order ID", HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
        }

        const order = await Sale.findById(orderId);
        if (!order) throw new AppError("Order not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);

        if (order.client.toString() !== userId) {
            throw new AppError("Unauthorized", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
        }

        if (order.status === SaleStatus.DISPUTED) {
            throw new AppError("Issue already raised for this order", HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
        }

        // Update order status
        order.status = SaleStatus.DISPUTED;
        order.issue = { message, raisedAt: new Date(), isResolved: false }; // Add `issue` field in your Sale schema
        await order.save();

        logger.info(`Issue raised for order ${orderId}`);
        return order;
    }

// Resolve issue (Admin)
    static async resolveIssue(orderId: string) {
        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            throw new AppError("Invalid Order ID", HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
        }

        const order = await Sale.findById(orderId);
        if (!order) throw new AppError("Order not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);

        if (order.status !== SaleStatus.DISPUTED) {
            throw new AppError("Order is not disputed", HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
        }

        order.status = SaleStatus.CONFIRMED;
        if (order.issue) {
            order.issue.isResolved = true;
            order.issue.resolvedAt = new Date();
        }

        await order.save();
        logger.info(`Issue resolved for order ${orderId}`);
        return order;
    }
    static async cancelOrder(orderId: string) {
        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            throw new AppError("Invalid Order ID", HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
        }

        const order = await Sale.findById(orderId)
            .populate("items.diamond")
            .populate("inquiry");

        if (!order) {
            throw new AppError("Order not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
        }

        if (order.status === SaleStatus.CANCELLED) {
            throw new AppError("Order already cancelled", HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
        }

        // Update order status
        order.status = SaleStatus.CANCELLED;

        if (order.issue) {
            order.issue.isResolved = true;
            order.issue.resolvedAt = new Date();
        }

        await order.save();

        // Extract diamond IDs
        const diamondIds = order.items.map(i => (i.diamond as any)._id);

        // Revert diamonds → AVAILABLE
        await Diamond.updateMany(
            { _id: { $in: diamondIds } },
            {
                $set: {
                    "data.availabilityStatus": AvailabilityStatus.AVAILABLE
                }
            }
        );

        // Update inquiry items → REJECTED (FIXED)
        await Inquiry.updateOne(
            { _id: order.inquiry._id },
            {
                $set: {
                    "items.$[item].status": InquiryItemStatus.REJECTED
                }
            },
            {
                arrayFilters: [
                    {
                        "item.diamondId": { $in: diamondIds }
                    }
                ]
            }
        );

        logger.info(
            `Order ${orderId} cancelled → diamonds AVAILABLE + inquiry items REJECTED`
        );

        return order;
    }
}