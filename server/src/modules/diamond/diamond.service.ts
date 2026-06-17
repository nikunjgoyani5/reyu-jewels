import Diamond, { IDiamond } from "../../models/Diamond.model";
import { AvailabilityStatus } from "../../models/constant";
import { CreateDiamondInput, UpdateDiamondInput } from "./diamond.validation";
import { AppError } from "../../utils/appError";
import { HTTP_STATUS, ErrorCode } from "../../constants/index";
import { deleteFromCloudinary } from "../../utils/cloudinary";
import logger from "../../utils/logger";
import diamondMapping from "../../constants/diamondFields.json";
import { DIAMOND_FILTER_CONFIG } from "./diamondFilterConfig";
import Role from "../../models/Role.model";
import User from "../../models/User.model";
import mongoose , { Types } from "mongoose";
import Wish from "../../models/Wish.model";

export class DiamondService {
    static async getFilterConfig() {


        return {
            ...DIAMOND_FILTER_CONFIG,

        };
    }
    private static mapInput(input: any) {
        const data: any = {};
        const additionalData: any = {};
        const knownFields = new Set(diamondMapping.knownFields);

        Object.keys(input).forEach(key => {
            if (knownFields.has(key)) {
                data[key] = input[key];
            } else {
                additionalData[key] = input[key];
            }
        });

        return { data, additionalData };
    }

    static async createDiamond(input: CreateDiamondInput): Promise<IDiamond> {
        logger.info(`Creating new diamond: ${input.name}, Stone ID: ${input.stoneId}`);

        // Transform certificateNumber if non-certified
        if (input.nonCertified && (input.certificateNumber === "" || input.certificateNumber === "None")) {
            input.certificateNumber = undefined;
        }

        const conflictQuery: any[] = [
            { "data.stoneId": input.stoneId }
        ];

        if (input.certificateNumber) {
            conflictQuery.push({ "data.certificateNumber": input.certificateNumber });
        }

        const conflict = await Diamond.findOne({ $or: conflictQuery });

        if (conflict) {
            if (conflict.data.stoneId === input.stoneId) {
                throw new AppError("Stone ID already exists", HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
            }
            throw new AppError("Certificate number already exists", HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
        }

        if (input.isVisible === undefined) {
            input.isVisible = true;
        }

        const { data, additionalData } = this.mapInput(input);
        const diamond: IDiamond = await Diamond.create({ data, additionalData });

        logger.info(`Diamond created successfully: ${diamond._id}`);
        return diamond;
    }

    static async getDiamondById(idOrCert: string, userId?: string) {
        const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrCert);

        const query: any = {
            $or: [{ "data.certificateNumber": idOrCert }]
        };

        if (isObjectId) {
            query.$or.push({ _id: new Types.ObjectId(idOrCert) });
        }

        const diamond: any = await Diamond.findOne(query).lean();
        if (!diamond) {
            throw new Error("Diamond not found");
        }

        const adminRole = await Role.findOne({ name: "ADMIN" }).lean();
        if (!adminRole) {
            throw new Error("Admin role not found");
        }

        const supplier = await User.findOne({ role: adminRole._id })
            .populate({
                path: "profileId",
                select: "fullName companyName email contactNo businessType country"
            })
            .select("profileId")
            .lean();

        const supplierProfile = supplier?.profileId || null;

        // 📏 Extract measurement logic
        const measurements = {
            length: diamond.data?.measLength,
            width: diamond.data?.measWidth,
            height: diamond.data?.measHeight,
            ratio:
                diamond.data?.ratio ??
                (diamond.data?.measLength && diamond.data?.measWidth
                    ? Number((diamond.data.measLength / diamond.data.measWidth).toFixed(2))
                    : undefined)
        };

        const response = {
            id: diamond._id,
            availabilityStatus: diamond.data?.availabilityStatus,
            diamondInformation: {
                nonCertified: diamond.data?.nonCertified,
                stoneId: diamond.data?.stoneId,
                lab: diamond.data?.lab,
                certificateNumber: diamond.data?.certificateNumber,
                inscription: diamond.data?.inscription,
                shape: diamond.data?.shape,
                carat: diamond.data?.carat,
                color: diamond.data?.color,
                colorType: diamond.data?.colorType,
                whiteColor: diamond.data?.whiteColor,
                fancyColor: diamond.data?.fancyColor,
                fancyPrimaryColor: diamond.data?.fancyPrimaryColor,
                fancySecondaryColor: diamond.data?.fancySecondaryColor,
                fancyIntensity: diamond.data?.fancyIntensity,
                overtone: diamond.data?.overtone,
                clarity: diamond.data?.clarity,
                cut: diamond.data?.cut,
                polish: diamond.data?.polish,
                symmetry: diamond.data?.symmetry,
                fluorIntensity: diamond.data?.fluorIntensity,
                fluorColor: diamond.data?.fluorColor,
                heartAndArrow: diamond.data?.heartAndArrow,
                eyeClean: diamond.data?.eyeClean,
                shade: diamond.data?.shade,
                blackInclusion: diamond.data?.blackInclusion,
                milky: diamond.data?.milky,
                bgm: diamond.data?.bgm || diamond.data?.BGM,
                growthType: diamond.data?.growthType,
                treat: diamond.data?.treat,
                location: diamond.data?.location,
                measurements, // ✅ Include measurements here
                proportions: {
                    depth: diamond.data?.depth,
                    table: diamond.data?.table,
                    crownAngle: diamond.data?.crownAngle,
                    crownHeight: diamond.data?.crownHeight,
                    pavilionAngle: diamond.data?.pavilionAngle,
                    pavilionHeight: diamond.data?.pavilionHeight,
                    starLength: diamond.data?.starLength,
                    lowerHalfLength: diamond.data?.lowerHalfLength
                },
                girdle: {
                    min: diamond.data?.girdleMin,
                    max: diamond.data?.girdleMax,
                    percentage: diamond.data?.girdlePercentage,
                    description: diamond.data?.girdle,
                    condition: diamond.data?.girdleCondition
                },
                culet: diamond.data?.culet,
                keyToSymbol: diamond.data?.keyToSymbol,
                comments: diamond.data?.comments,
                description: diamond.data?.description
            },
            pricing: {
                rapPrice: diamond.data?.rapPrice,
                discount: diamond.data?.discount,
                pricePerCarat: diamond.data?.pricePerCt,
                totalPrice: diamond.data?.totalPrice,
                estimatedValue: diamond.additionalData?.value
            },
            media: {
                certificateUrl: diamond.data?.certificateUrl,
                video: diamond.data?.video?.url,
                images: diamond.data?.images || []
            },
            supplierInformation: supplierProfile,
            timestamps: {
                createdAt: diamond.createdAt,
                updatedAt: diamond.updatedAt
            },
            isWishlisted: false
        };

        if (userId) {
            const wish = await Wish.findOne({ userId, "diamonds.diamondId": diamond._id });
            response.isWishlisted = !!wish;
        }

        return response;
    }
    static generateShareMetadata(diamond: any): { title: string; description: string; image: string; video: string } {
        if (!diamond || !diamond.diamondInformation) return { title: "", description: "", image: "", video: "" };
        const { shape, carat, colorType, fancyPrimaryColor, color, clarity } = diamond.diamondInformation;
        const { images, video } = diamond.media || {};

        const colorVal = colorType === 'White' ? color : fancyPrimaryColor;

        const titleParts = [shape, carat ? `${carat} Carat` : '', colorVal, clarity, 'Diamond'];
        const title = titleParts.filter(Boolean).join(' ').trim().replace(/\s+/g, ' ');
        const description = `Check out this gorgeous ${title}. View full details, certificate, and 360-degree video.`;
        
        const image = (images && images.length > 0) ? images[0] : '';
        const videoUrl = video || '';

        return {
            title,
            description,
            image,
            video: videoUrl
        };
    }

    static async updateDiamond(id: string, input: UpdateDiamondInput): Promise<IDiamond | null> {
        logger.info(`Updating diamond: ${id}`);
        const diamond = await Diamond.findById(id);
        if (!diamond) {
            logger.warn(`Diamond not found for update: ${id}`);
            throw new AppError("Diamond not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
        }

        // Determine if non-certified (from input or existing record)
        const isNonCertified = input.nonCertified !== undefined ? input.nonCertified : diamond.data.nonCertified;

        // Transform certificateNumber if non-certified
        if (isNonCertified && (input.certificateNumber === "" || input.certificateNumber === "None")) {
            input.certificateNumber = undefined;
        }

        const { data: newData, additionalData: newAdditionalData } = this.mapInput(input);

        // Check uniqueness for stoneId and certificateNumber if they are being updated
        if (input.certificateNumber || input.stoneId) {
            const orConditions: any[] = [];

            if (input.stoneId) {
                orConditions.push({ "data.stoneId": input.stoneId });
            }

            if (input.certificateNumber) {
                orConditions.push({ "data.certificateNumber": input.certificateNumber });
            }

            const conflict = await Diamond.findOne({
                _id: { $ne: id },
                $or: orConditions
            });

            if (conflict) {
                if (input.stoneId && conflict.data.stoneId === input.stoneId) {
                    throw new AppError("Stone ID already exists", HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
                }
                throw new AppError("Certificate number already exists", HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
            }
        }

        // Handle Cloudinary file deletion for updated images
        if (input.images && input.images.length > 0) {
            const oldImages = (diamond.data.images || []).filter((img: string) => !input.images?.includes(img));
            if (oldImages.length > 0) {
                logger.info(`Cleaning up ${oldImages.length} old images for diamond: ${id}`);
                for (const img of oldImages) {
                    await deleteFromCloudinary(img, "image");
                }
            }
        }

        // Handle Cloudinary file deletion for updated video
        if (input.video && diamond.data.video && input.video !== diamond.data.video) {
            logger.info(`Replacing video for diamond: ${id}`);
            await deleteFromCloudinary(diamond.data.video, "video");
        }

        // Handle Cloudinary file deletion for updated certificate
        if (input.certificateUrl && diamond.data.certificateUrl && input.certificateUrl !== diamond.data.certificateUrl) {
            logger.info(`Replacing certificate for diamond: ${id}`);
            const isPdf = diamond.data.certificateUrl.toLowerCase().endsWith(".pdf");
            await deleteFromCloudinary(diamond.data.certificateUrl, isPdf ? "raw" : "image");
        }

        diamond.data = { ...diamond.data, ...newData };
        diamond.additionalData = { ...diamond.additionalData, ...newAdditionalData };

        await diamond.save();

        logger.info(`Diamond updated successfully: ${id}`);
        return diamond;
    }

    static async updateDiamondStatus(
        id: string,
        input: { availabilityStatus?: AvailabilityStatus; isVisible?: boolean }
    ): Promise<IDiamond | null> {

        logger.info(`Updating diamond status: ${id}`);

        const diamond = await Diamond.findById(id);
        if (!diamond) {
            throw new AppError("Diamond not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
        }

        // Update diamond fields
        if (input.availabilityStatus !== undefined) {
            diamond.data.availabilityStatus = input.availabilityStatus;
        }

        if (input.isVisible !== undefined) {
            diamond.data.isVisible = input.isVisible;
        }

        await diamond.save();


        // MAIN RULE: AVAILABLE → REJECT ALL inquiry items
        if (input.availabilityStatus === AvailabilityStatus.AVAILABLE) {

            const Inquiry = (await import("../../models/Inquiry.model")).default;
            const { InquiryItemStatus } = await import("../../models/constant");

            await Inquiry.updateMany(
                { "items.diamondId": id },
                {
                    $set: {
                        "items.$[elem].status": InquiryItemStatus.REJECTED,
                        "items.$[elem].updatedAt": new Date()
                    }
                },
                {
                    arrayFilters: [
                        { "elem.diamondId": new mongoose.Types.ObjectId(id) }
                    ]
                }
            );

            logger.info(`Diamond ${id} → AVAILABLE → Inquiry items → REJECTED`);
        }

        return diamond;
    }

    static async deleteDiamond(id: string): Promise<void> {
        logger.info(`Attempting to delete diamond: ${id}`);
        const diamond = await Diamond.findById(id);
        if (!diamond) {
            logger.warn(`Diamond not found for deletion: ${id}`);
            throw new AppError("Diamond not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
        }

        // Delete images from Cloudinary
        if (diamond.data.images && diamond.data.images.length > 0) {
            logger.info(`Deleting ${diamond.data.images.length} images from Cloudinary for diamond: ${id}`);
            for (const img of diamond.data.images) {
                await deleteFromCloudinary(img, "image");
            }
        }

        // Delete video from Cloudinary
        if (diamond.data.video) {
            logger.info(`Deleting video from Cloudinary for diamond: ${id}`);
            await deleteFromCloudinary(diamond.data.video, "video");
        }

        // Delete certificate from Cloudinary
        if (diamond.data.certificateUrl) {
            logger.info(`Deleting certificate from Cloudinary for diamond: ${id}`);
            const isPdf = diamond.data.certificateUrl.toLowerCase().endsWith(".pdf");
            await deleteFromCloudinary(diamond.data.certificateUrl, isPdf ? "raw" : "image");
        }

        await Diamond.findByIdAndDelete(id);
        logger.info(`Diamond deleted successfully from database: ${id}`);

        // Cleanup inquiries referencing this diamond
        const Inquiry = (await import("../../models/Inquiry.model")).default;

        // Delete inquiries where this was the only diamond
        const deleteResult = await Inquiry.deleteMany({
            items: { $size: 1 },
            "items.diamondId": id
        });

        // Pull this diamond from other inquiries
        const pullResult = await Inquiry.updateMany(
            { "items.diamondId": id },
            { $pull: { items: { diamondId: id } } }
        );

        logger.info(`Cleaned up inquiries after diamond ${id} deletion. Deleted ${deleteResult.deletedCount} single-item inquiries and removed from ${pullResult.modifiedCount} others.`);
    }

    static async getDiamonds(filters: any, pagination: { page: number; limit: number }, userRole?: string, userId?: string): Promise<{ diamonds: any[]; total: number }> {
        const { page, limit } = pagination;
        const skip = (page - 1) * limit;

        const query: any = {};

        // Force 'Available' status for non-admin users
        if (userRole !== "ADMIN") {
            query["data.availabilityStatus"] = AvailabilityStatus.AVAILABLE;
        }

        // 1. Handle Search (General keyword search across several fields)
        if (filters.search) {
            const searchRegex = { $regex: filters.search, $options: "i" };

            // Fetch supplier name (Admin) to see if it matches the search term
            const adminRole = await Role.findOne({ name: "ADMIN" }).lean();
            let adminName = "Admin";
            if (adminRole) {
                const adminUser = await User.findOne({ role: adminRole._id })
                    .populate({ path: "profileId", select: "fullName" })
                    .select("profileId")
                    .lean();
                adminName = (adminUser?.profileId as any)?.fullName || "Admin";
            }

            const isSupplierMatch = adminName.toLowerCase().includes(filters.search.toLowerCase());

            query.$or = [
                { "data.stoneId": searchRegex },
                { "data.certificateNumber": searchRegex },
                { "data.lab": searchRegex },
                { "data.shape": searchRegex }
            ];

            if (isSupplierMatch) {
                // If search matches the supplier name, include match-all logic for current single-supplier setup
                query.$or.push({ _id: { $exists: true } });
            }

            delete filters.search;
        }

        // 2. Process all other filters
        Object.keys(filters).forEach(key => {
            const val = filters[key];

            // Handle numeric ranges
            if (typeof val === 'object' && val !== null && (val.min !== undefined || val.max !== undefined || val.eq !== undefined)) {
                const rangeQuery: any = {};
                if (val.min !== undefined) rangeQuery.$gte = val.min;
                if (val.max !== undefined) rangeQuery.$lte = val.max;
                if (val.eq !== undefined) {
                    query[`data.${key}`] = val.eq;
                } else {
                    query[`data.${key}`] = rangeQuery;
                }
            }
            // Handle specific fields that might be top-level or need regex
            else if (key === "stoneId" || key === "certificateNumber") {
                query[`data.${key}`] = { $regex: val, $options: "i" };
            }
            // Handle boolean isVisible
            else if (key === "isVisible") {
                query[`data.${key}`] = val;
            }
            // Handle everything else (equality)
            else {
                query[`data.${key}`] = val;
            }
        });

        // Apply default visibility filter if not specified (show both true and undefined)
        if (query["data.isVisible"] === undefined) {
            query["data.isVisible"] = { $ne: false };
        }

        logger.info(`Fetching diamonds with filtered query: ${JSON.stringify(query)}, page: ${page}, limit: ${limit}`);

        const [diamonds, total] = await Promise.all([
            Diamond.find(query)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Diamond.countDocuments(query)
        ]);

        // Fetch supplier info (Admin)
        const adminRole = await Role.findOne({ name: "ADMIN" }).lean();
        let supplierName = "Admin";

        if (adminRole) {
            const supplier = await User.findOne({ role: adminRole._id })
                .populate({
                    path: "profileId",
                    select: "fullName"
                })
                .select("profileId")
                .lean();

            if (supplier?.profileId && typeof supplier.profileId === 'object' && 'fullName' in supplier.profileId) {
                supplierName = (supplier.profileId as any).fullName;
            }
        }

        const wishSet = new Set();
        if (userId) {
            const userWish = await Wish.findOne({ userId }).select("diamonds.diamondId").lean();
            if (userWish && Array.isArray(userWish.diamonds)) {
                userWish.diamonds.forEach((w: any) => {
                    if (w.diamondId) wishSet.add(w.diamondId.toString());
                });
            }
        }

        const formattedDiamonds = diamonds.map(d => ({
            ...d,
            supplierName,
            isWishlisted: wishSet.has(d._id.toString())
        }));

        return { diamonds: formattedDiamonds, total };
    }
}