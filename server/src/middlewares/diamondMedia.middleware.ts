import { Request, Response, NextFunction } from "express";
import logger from "../utils/logger";
import Diamond from "../models/Diamond.model";

export const mergeDiamondMedia = async (req: Request, res: Response, next: NextFunction) => {
    const diamondId = req.params.diamondId;

    // 1. Handle Images Merging
    let existingImages: string[] = [];

    // If images are missing from body and files, try to preserve existing ones from DB
    if (diamondId && !req.body.images && (!req.files || !(req.files as any).images)) {
        try {
            const existingDiamond = await Diamond.findById(diamondId);
            if (existingDiamond && existingDiamond.data.images) {
                existingImages = existingDiamond.data.images;
            }
        } catch (error) {
            logger.error(`Error fetching existing diamond for media merge: ${error}`);
        }
    } else if (req.body.images) {
        if (typeof req.body.images === 'string') {
            try {
                // Try parsing if it's a JSON string (e.g. from frontend FormData)
                const parsed = JSON.parse(req.body.images);
                existingImages = Array.isArray(parsed) ? parsed : [req.body.images];
            } catch (e) {
                // If not JSON, treat as a single string URL
                existingImages = [req.body.images];
            }
        } else {
            existingImages = Array.isArray(req.body.images) ? req.body.images : [];
        }
    }

    if (req.files) {
        const files = req.files as { [fieldname: string]: Express.Multer.File[] };
        logger.info(`Processing media for diamond: ${diamondId || 'new'}`);

        const newImageFiles = files.images || [];
        if (newImageFiles.length > 0) {
            let fileIndex = 0;
            // Map over existing images and replace placeholders with new files
            const mergedImages = existingImages.map((img: any) => {
                if (typeof img === 'string' && (img === "(binary)" || !img.startsWith("http")) && fileIndex < newImageFiles.length) {
                    return newImageFiles[fileIndex++].path;
                }
                return img;
            });

            // Append any remaining new files that weren't placeholders
            while (fileIndex < newImageFiles.length) {
                mergedImages.push(newImageFiles[fileIndex++].path);
            }
            req.body.images = mergedImages;
        } else {
            req.body.images = existingImages;
        }

        // 2. Handle Video
        if (files.video && files.video.length > 0) {
            req.body.video = files.video[0].path;
        }

        // 3. Handle Certificate
        if (files.certificateUrl && files.certificateUrl.length > 0) {
            req.body.certificateUrl = files.certificateUrl[0].path;
        }
    } else if (existingImages.length > 0) {
        req.body.images = existingImages;
    }

    // Final cleanup: filter out any remaining placeholders like "(binary)" that didn't get replaced
    if (req.body.images && Array.isArray(req.body.images)) {
        req.body.images = req.body.images.filter((img: any) => typeof img === 'string' && img.startsWith("http"));
    } else if (req.body.images && typeof req.body.images === 'string') {
        if (!req.body.images.startsWith("http")) {
            delete req.body.images;
        } else {
            req.body.images = [req.body.images];
        }
    }

    next();
};
