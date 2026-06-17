import mongoose, { Types } from "mongoose";
import Inquiry, { IInquiry } from "../../models/Inquiry.model";
import User from "../../models/User.model";
import Profile from "../../models/Profile.model";
import InquiryBasket from "../../models/InquiryBasket.model";
import Diamond from "../../models/Diamond.model";
import { AvailabilityStatus , InquiryItemStatus} from "../../models/constant";
import { AppError } from "../../utils/appError";
import { HTTP_STATUS, ErrorCode } from "../../constants/index";
import logger from "../../utils/logger";
import { deleteFromCloudinary } from "../../utils/cloudinary";
import config from "../../config/env";
import { applyCommonMemoryFilters } from "../../utils/filterUtils";

export interface InquiryFilters {
    startDate?: string;
    endDate?: string;
    customerName?: string;
}

export interface InquiryPagination {
    page: number;
    limit: number;
}

export interface InquirySort {
    sortBy?: string;
    sortOrder?: "asc" | "desc";
}

export class InquiryService {
    static async getAllInquiries(
        filters: InquiryFilters & {
            search?: string;
            minAmount?: number;
            maxAmount?: number;
            minDiamonds?: number;
            maxDiamonds?: number;
        },
        pagination: InquiryPagination,
        sort: InquirySort
    ): Promise<{ inquiries: any[]; total: number }> {
        const { page, limit } = pagination;
        const skip = (page - 1) * limit;

        const query: any = {};

        // Date Range Filter
        if (filters.startDate || filters.endDate) {
            query.createdAt = {};
            if (filters.startDate) {
                query.createdAt.$gte = new Date(filters.startDate);
            }
            if (filters.endDate) {
                const end = new Date(filters.endDate);
                end.setHours(23, 59, 59, 999);
                query.createdAt.$lte = end;
            }
        }

        // Customer Name Search
        if (filters.customerName) {
            const profiles = await Profile.find({
                $or: [
                    { fullName: { $regex: filters.customerName, $options: "i" } },
                    { companyName: { $regex: filters.customerName, $options: "i" } }
                ]
            }).select("_id");

            const profileIds = profiles.map(p => p._id);
            const users = await User.find({ profileId: { $in: profileIds } }).select("_id");
            const userIds = users.map(user => user._id);
            query.clientId = { $in: userIds };
        }

        // Sorting
        const sortOptions: any = {};
        if (sort.sortBy) {
            sortOptions[sort.sortBy] = sort.sortOrder === "asc" ? 1 : -1;
        } else {
            sortOptions.createdAt = -1; // Default sort
        }

        logger.info(`Fetching inquiries with query: ${JSON.stringify(query)}, page: ${page}, limit: ${limit}`);

        const [inquiries, total] = await Promise.all([
            Inquiry.find(query)
                .populate({
                    path: "clientId",
                    populate: {
                        path: "profileId",
                        select: "fullName companyName email contactNo country"
                    }
                })
                .populate({
                    path: "items.diamondId",
                    select: "data"
                })
                .sort(sortOptions)
                .skip(skip)
                .limit(limit)
                .lean(),
            Inquiry.countDocuments(query)
        ]);

        const processedInquiries = inquiries.map(inquiry => {
            const customer = (inquiry.clientId as any)?.profileId?.fullName || "N/A";
            const company = (inquiry.clientId as any)?.profileId?.companyName || "N/A";

            // Filter out items where diamondId is null (dangling references)
            const validItems = inquiry.items.filter((item: any) => item.diamondId !== null);

            const totalAmount = validItems.reduce((sum: number, item: any) => {
                const price = item.diamondId?.data?.totalPrice || 0;
                return sum + (price * item.quantity);
            }, 0);

            const totalDiamonds = validItems.length;

            return {
                ...inquiry,
                orderId: inquiry._id,
                customerName: customer,
                companyName: company,
                totalAmount,
                totalDiamonds, // <-- new
                orderDate: inquiry.createdAt
            };
        });

        // ================= APPLY NEW FILTERS =================
        const filteredInquiries = applyCommonMemoryFilters(processedInquiries, {
            search: filters.search,
            minAmount: filters.minAmount,
            maxAmount: filters.maxAmount,
            minDiamonds: filters.minDiamonds,
            maxDiamonds: filters.maxDiamonds
        });

        return { inquiries: filteredInquiries, total: filteredInquiries.length };
    }

    static async getInquiryById(id: string, clientId?: string): Promise<any> {
        const query: any = { _id: id };
        if (clientId) {
            query.clientId = clientId;
        }

        const inquiry = await Inquiry.findOne(query)
            .populate({
                path: "clientId",
                populate: {
                    path: "profileId",
                    select: "fullName companyName email contactNo country"
                }
            })
            .populate({
                path: "items.diamondId",
            })
            .lean();

        if (!inquiry) {
            throw new AppError("Inquiry not found or access denied", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
        }

        const items = (inquiry as any).items
            .filter((item: any) => item.diamondId !== null) // Filter out dangling references
            .map((item: any) => {
                const d = item.diamondId;
                return {
                    ...item,
                    image: d?.data?.images?.[0] || d?.data?.videoFrame || null,
                    shape: d?.data?.shape,
                    carat: d?.data?.carat,
                    color: d?.data?.colorType === "Fancy" ? d?.data?.fancyPrimaryColor : d?.data?.color,
                    clarity: d?.data?.clarity,
                    price: d?.data?.totalPrice,
                    certificateNumber: d?.data?.certificateNumber,
                    stoneId: d?.data?.stoneId
                };
            });

        const totalAmount = items.reduce((sum: number, item: any) => {
            return sum + (item.price * item.quantity || 0);
        }, 0);

        const customerInfo = {
            fullName: (inquiry.clientId as any)?.profileId?.fullName,
            companyName: (inquiry.clientId as any)?.profileId?.companyName,
            email: (inquiry.clientId as any)?.profileId?.email,
            phone: (inquiry.clientId as any)?.profileId?.contactNo,
            address: (inquiry.clientId as any)?.officeAddress,
            country: (inquiry.clientId as any)?.profileId?.country
        };

        return {
            id : inquiry._id,
            inquiryId: inquiry.inquiryId,
            inquiryDate: inquiry.createdAt as Date,
            customerInfo,
            items,
            totalAmount,
            adminNote: inquiry.adminNote
        };
    }

    static async getUserRecentInquiries(clientId: string, limit: number = 5): Promise<any[]> {
        logger.info(`Fetching recent inquiries for client: ${clientId}, limit: ${limit}`);

        const inquiries = await Inquiry.find({ clientId })
            .populate({
                path: "items.diamondId",
                select: "data"
            })
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();

        return inquiries.map(inquiry => {
            // Filter out items where diamondId is null (dangling references)
            const validItems = inquiry.items.filter((item: any) => item.diamondId !== null);

            const totalAmount = validItems.reduce((sum: number, item: any) => {
                const price = item.diamondId?.data?.totalPrice || 0;
                return sum + (price * item.quantity);
            }, 0);

            const totalDiamonds = validItems.length;

            return {
                ...inquiry,
                items: validItems, // Update items with filtered list
                inquiryId: inquiry.inquiryId,
                totalAmount,
                totalDiamonds,
                orderDate: inquiry.createdAt
            };
        });
    }

    static async createDirectInquiry(clientId: string, items: { diamondId: string; quantity: number }[], message?: string): Promise<IInquiry> {
        logger.info(`Creating direct inquiry for client: ${clientId}`);

        let session;
        // Transaction is only started in production as per project pattern
        if (config.nodeEnv === "production") {
            session = await mongoose.startSession();
            session.startTransaction();
        }

        try {
            const inquiredDiamondIds = items.map(i => i.diamondId);

            // 1. Validate diamonds exist and are available
            // Using a loop for individual error messages, or we could use find with $in
            const diamonds = session
                ? await Diamond.find({ _id: { $in: inquiredDiamondIds } }).session(session)
                : await Diamond.find({ _id: { $in: inquiredDiamondIds } });

            if (diamonds.length !== inquiredDiamondIds.length) {
                throw new AppError("One or more diamonds not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
            }

            for (const diamond of diamonds) {
                if (diamond.data?.availabilityStatus !== AvailabilityStatus.AVAILABLE) {
                    throw new AppError(`Diamond ${diamond.data?.stoneId || diamond._id} is not available for inquiry (Status: ${diamond.data?.availabilityStatus})`, HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
                }
            }

            // 2. Create the inquiry
            const inquiryArray = await Inquiry.create([{
                clientId,
                items: items.map(item => ({
                    diamondId: item.diamondId,
                    quantity: item.quantity
                })),
                message
            }], { session });

            const inquiry = inquiryArray[0];

            // 3. Remove these items from basket if they exist there
            await InquiryBasket.findOneAndUpdate(
                { clientId },
                { $pull: { items: { diamondId: { $in: inquiredDiamondIds } } } },
                { session }
            );

            // 4. Update diamonds' availabilityStatus to On-Hold
            await Diamond.updateMany(
                { _id: { $in: inquiredDiamondIds } },
                { $set: { "data.availabilityStatus": AvailabilityStatus.ON_HOLD } },
                { session }
            );

            if (session) await session.commitTransaction();

            logger.info(`Direct inquiry created: ${inquiry._id}. Diamonds set to On-Hold.`);
            return inquiry;
        } catch (error) {
            if (session) await session.abortTransaction();
            logger.error(`Failed to create direct inquiry for client: ${clientId}:`, error);
            throw error;
        } finally {
            if (session) session.endSession();
        }
    }

    /**
     * Create inquiry from basket
     * Diamonds included in inquiry are immediately removed from basket
     */
    static async createInquiryFromBasket(
        clientId: string,
        message?: string
    ): Promise<IInquiry> {
        logger.info(`Creating inquiry from basket for client: ${clientId}`);

        // 1️⃣ Fetch basket with populated diamonds including `data`
        const basket = await InquiryBasket.findOne({ clientId }).populate({
            path: "items.diamondId",
            select: "_id data" // ensures we have availabilityStatus and stoneId inside data
        });


        if (!basket || basket.items.length === 0) {
            throw new AppError(
                "Inquiry basket is empty",
                HTTP_STATUS.BAD_REQUEST,
                "BAD_REQUEST"
            );
        }

        // 2️⃣ Prepare items for inquiry
        const itemsToInquire: { diamondId: any; quantity: number }[] = [];

        for (const basketItem of basket.items) {
            const diamond = basketItem.diamondId as any;

            console.log("Checking diamond availability:", {
                id: diamond?._id,
                stoneId: diamond?.data?.stoneId,
                availabilityStatus: diamond?.data?.availabilityStatus
            });

            if (!diamond?.data?.availabilityStatus || diamond.data.availabilityStatus !== "Available") {
                throw new AppError(
                    `Diamond ${diamond.data.stoneId || diamond._id} is not available for inquiry (Status: ${diamond.data.availabilityStatus})`,
                    HTTP_STATUS.BAD_REQUEST,
                    "BAD_REQUEST"
                );
            }

            itemsToInquire.push({
                diamondId: diamond,
                quantity: basketItem.quantity
            });
        }

        // 3️⃣ Create the inquiry
        const inquiry = await Inquiry.create({
            clientId,
            inquiryBasket: basket._id,
            items: itemsToInquire.map(i => ({
                diamondId: (i.diamondId as any)?._id || i.diamondId,
                quantity: i.quantity
            })),
            message
        });

        // 4️⃣ Update diamonds' availabilityStatus to On-Hold
        const inquiredDiamondIds = itemsToInquire.map(i => (i.diamondId as any)?._id || i.diamondId);
        await Diamond.updateMany(
            { _id: { $in: inquiredDiamondIds } },
            { $set: { "data.availabilityStatus": "On-Hold" } }
        );

        // 5️⃣ Remove all inquired diamonds from basket
        basket.items = [];
        await basket.save();

        logger.info(
            `Inquiry created: ${inquiry._id}. All diamonds removed from basket and status set to On-Hold.`
        );

        return inquiry;
    }
    static async updateInquiryItemStatus(
        inquiryId: string,
        diamondId: string,
        newStatus: InquiryItemStatus,
        adminId?: string,
        updateInventory: boolean = true
    ) {
        // 1. Fetch inquiry
        const inquiry = await Inquiry.findById(inquiryId);
        if (!inquiry) {
            throw new AppError("Inquiry not found", HTTP_STATUS.NOT_FOUND, "NOT_FOUND");
        }

        // 2. Find item
        const item = inquiry.items.find(i => i.diamondId.toString() === diamondId);
        if (!item) {
            throw new AppError("Diamond not found in this inquiry", HTTP_STATUS.NOT_FOUND, "NOT_FOUND");
        }

        // 3. VALID TRANSITIONS (✅ FIXED)
        const validTransitions: Record<InquiryItemStatus, InquiryItemStatus[]> = {
            [InquiryItemStatus.PENDING]: [
                InquiryItemStatus.ORDERED,
                InquiryItemStatus.REJECTED
            ],
            [InquiryItemStatus.REJECTED]: [
                InquiryItemStatus.PENDING
            ],
            [InquiryItemStatus.ORDERED]: [] // locked
        };

        const currentStatus = item.status as InquiryItemStatus;

        // ✅ SAFETY CHECK (prevents crash)
        const allowedTransitions = validTransitions[currentStatus];

        if (!allowedTransitions) {
            throw new AppError(
                `Invalid current status: ${item.status}`,
                HTTP_STATUS.BAD_REQUEST,
                "BAD_REQUEST"
            );
        }

        if (
            currentStatus !== newStatus &&
            !allowedTransitions.includes(newStatus)
        ) {
            throw new AppError(
                `Invalid status transition from ${currentStatus} to ${newStatus}`,
                HTTP_STATUS.BAD_REQUEST,
                "BAD_REQUEST"
            );
        }

        // 4. Update status
        item.status = newStatus;
        item.updatedAt = new Date();

        // 5. Inventory mapping
        if (updateInventory) {
            const statusMapping: Record<InquiryItemStatus, AvailabilityStatus> = {
                [InquiryItemStatus.PENDING]: AvailabilityStatus.ON_HOLD,
                [InquiryItemStatus.ORDERED]: AvailabilityStatus.SOLD,
                [InquiryItemStatus.REJECTED]: AvailabilityStatus.AVAILABLE,
            };

            await Diamond.findByIdAndUpdate(diamondId, {
                "data.availabilityStatus": statusMapping[newStatus]
            });
        }

        // 6. Status history (optional)
        (item as any).statusHistory = (item as any).statusHistory || [];
        (item as any).statusHistory.push({
            status: newStatus,
            changedBy: adminId ? new Types.ObjectId(adminId) : null,
            changedAt: new Date(),
        });

        // 7. Save
        await inquiry.save();

        return item;
    }
}

