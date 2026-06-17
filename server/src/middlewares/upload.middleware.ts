import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.config";
import { AppError } from "../utils/appError";
import { HTTP_STATUS, ErrorCode } from "../constants/index";

const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: async (req: any, file: Express.Multer.File) => {
        const isVideo = file.mimetype.startsWith("video");
        const isPdf = file.mimetype === "application/pdf";
        const isImage = file.mimetype.startsWith("image");

        let folder = "reyu-jewels/diamonds/images";
        let resource_type: "image" | "video" | "raw" = "image";

        // Folder logic
        if (file.fieldname === "invoiceFile") {
            folder = "reyu-jewels/inquiries/invoices";
        } else if (file.fieldname === "certificateUrl") {
            folder = "reyu-jewels/diamonds/certificates";
        } else if (isVideo) {
            folder = "reyu-jewels/diamonds/videos";
        }

        // Resource type logic
        if (isVideo) {
            resource_type = "video";
        } else if (isPdf) {
            resource_type = "raw";
        } else {
            resource_type = "image";
        }

        const extension = file.originalname.split(".").pop();
        const basePublicId = `${Date.now()}-${file.originalname.split(".")[0]}`;

        return {
            folder,
            resource_type,
            allowed_formats: isVideo ? ["mp4", "mov", "avi"] : (isPdf ? ["pdf"] : ["jpg", "jpeg", "png", "webp"]),
            public_id: `${basePublicId}.${extension}`,
        };
    },
});

const fileFilter = (req: any, file: any, cb: any) => {
    if (
        file.mimetype.startsWith("image/") ||
        file.mimetype.startsWith("video/") ||
        file.mimetype === "application/pdf"
    ) {
        cb(null, true);
    } else {
        cb(new AppError("Invalid file type. Only images, videos and PDFs are allowed.", HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST), false);
    }
};

export const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
    },
});

export const uploadDiamondMedia = upload.fields([
    { name: "images", maxCount: 5 },
    { name: "video", maxCount: 1 },
    { name: "certificateUrl", maxCount: 1 },
]);

export const uploadInvoice = upload.single("invoiceFile");
