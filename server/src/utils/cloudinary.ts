import cloudinary from "../config/cloudinary.config";
import { AppError } from "./appError";
import { HTTP_STATUS, ErrorCode } from "../constants/index";
import logger from "./logger";

/**
 * Extracts the public_id from a Cloudinary URL.
 * Example: https://res.cloudinary.com/demo/image/upload/v123456789/sample.jpg -> sample
 * @param url The Cloudinary URL
 * @param resourceType "image", "video", or "raw"
 * @returns The public_id
 */
export const getPublicIdFromUrl = (url: string, resourceType: "image" | "video" | "raw" = "image"): string => {
    try {
        const urlWithoutQuery = url.split("?")[0];

        // Only process Cloudinary URLs for this project
        if (!urlWithoutQuery.includes("res.cloudinary.com") || !urlWithoutQuery.includes("reyu-jewels")) {
            return "";
        }

        const parts = urlWithoutQuery.split("/");

        // Find where the folder starts (reyu-jewels)
        const folderIndex = parts.indexOf("reyu-jewels");
        let publicIdWithExtension = "";

        if (folderIndex !== -1) {
            publicIdWithExtension = parts.slice(folderIndex).join("/");
        } else {
            publicIdWithExtension = parts[parts.length - 1];
        }

        // For 'raw' resources (like PDFs), the extension is part of the public_id
        if (resourceType === "raw") {
            return decodeURIComponent(publicIdWithExtension);
        }

        // Remove the file extension for images and videos
        const lastDotIndex = publicIdWithExtension.lastIndexOf(".");
        const publicId = lastDotIndex !== -1
            ? publicIdWithExtension.substring(0, lastDotIndex)
            : publicIdWithExtension;

        // Decode URL characters (e.g., %20 to space)
        return decodeURIComponent(publicId);
    } catch (error) {
        logger.error("Error extracting public ID from URL", { url, error });
        return "";
    }
};

/**
 * Deletes a file from Cloudinary.
 * @param url The Cloudinary URL of the file to delete
 * @param resourceType "image" or "video" or "raw"
 */
export const deleteFromCloudinary = async (url: string, resourceType: "image" | "video" | "raw" = "image"): Promise<void> => {
    const publicId = getPublicIdFromUrl(url, resourceType);
    if (!publicId) return;

    try {
        logger.info(`Attempting to delete ${resourceType} from Cloudinary: ${publicId}`);
        const result = await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
        logger.info(`Cloudinary deletion result for ${publicId}:`, result);
    } catch (error) {
        logger.error(`Failed to delete ${resourceType} from Cloudinary: ${publicId}`, { error });
    }
};
