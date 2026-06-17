import { Request, Response, NextFunction } from "express";
import { DiamondService } from "./diamond.service";
import { sendSuccess, sendPaginated } from "../../utils/apiResponse";
import { HTTP_STATUS } from "../../constants/index";
import config from "../../config/env";

export class DiamondController {
    static async getFilterConfig(req: Request, res: Response, next: NextFunction) {
        try {
            const config = await DiamondService.getFilterConfig();
            return sendSuccess(res, HTTP_STATUS.OK, "Filter configuration retrieved successfully", config);
        } catch (error) {
            next(error);
        }
    }

    static async createDiamond(req: Request, res: Response, next: NextFunction) {
        try {
            console.log(req.body);
            const diamond = await DiamondService.createDiamond(req.body);

            return sendSuccess(res, HTTP_STATUS.CREATED, "Diamond created successfully", diamond);
        } catch (error) {
            next(error);
        }
    }

    static async getDiamond(req: Request, res: Response, next: NextFunction) {
        try {
            // diamondId can be either an ObjectId or a certificate number
            const { diamondId } = req.params;
            const userId = (req.user as any)?._id;
            const diamond = await DiamondService.getDiamondById(diamondId as string, userId);
            if (!diamond) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({ success: false, message: "Diamond not found" });
            }

            const shareMetadata = DiamondService.generateShareMetadata(diamond);
            return sendSuccess(res, HTTP_STATUS.OK, "Diamond retrieved successfully", {
                ...diamond,
                shareMetadata
            });
        } catch (error) {
            next(error);
        }
    }

    static async getSharePreview(req: Request, res: Response, next: NextFunction) {
        try {
            const { diamondId } = req.params;
            const diamond = await DiamondService.getDiamondById(diamondId as string);

            if (!diamond) {
                return res.status(HTTP_STATUS.NOT_FOUND).send("Diamond not found");
            }

            const metadata = DiamondService.generateShareMetadata(diamond);
            const redirectUrl = `${config.clientUrl}/diamonds/${diamondId}`;

            const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${metadata.title || 'Diamond Details'}</title>
    
    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website">
    <meta property="og:url" content="${redirectUrl}">
    <meta property="og:title" content="${metadata.title || ''}">
    <meta property="og:description" content="${metadata.description || ''}">
    <meta property="og:image" content="${metadata.image || metadata.video || ''}">
    ${metadata.video ? `<meta property="og:video" content="${metadata.video}">` : ''}

    <!-- Twitter -->
    <meta property="twitter:card" content="summary_large_image">
    <meta property="twitter:url" content="${redirectUrl}">
    <meta property="twitter:title" content="${metadata.title || ''}">
    <meta property="twitter:description" content="${metadata.description || ''}">
    <meta property="twitter:image" content="${metadata.image || metadata.video || ''}">

    <!-- Redirection -->
    <meta http-equiv="refresh" content="0;url=${redirectUrl}">
    <script type="text/javascript">
        window.location.href = "${redirectUrl}";
    </script>
</head>
<body>
    <p>Redirecting to <a href="${redirectUrl}">${redirectUrl}</a>...</p>
</body>
</html>
            `.trim();

            res.setHeader('Content-Type', 'text/html');
            return res.status(HTTP_STATUS.OK).send(html);
        } catch (error) {
            next(error);
        }
    }

    static async updateDiamond(req: Request, res: Response, next: NextFunction) {
        try {
            const { diamondId } = req.params;
            console.log(req.body);
            const diamond = await DiamondService.updateDiamond(diamondId as string, req.body);

            return sendSuccess(res, HTTP_STATUS.OK, "Diamond updated successfully", diamond);
        } catch (error) {
            next(error);
        }
    }

    static async deleteDiamond(req: Request, res: Response, next: NextFunction) {
        try {
            const { diamondId } = req.params;
            await DiamondService.deleteDiamond(diamondId as string);

            return sendSuccess(res, HTTP_STATUS.OK, "Diamond deleted successfully");
        } catch (error) {
            next(error);
        }
    }

    static async updateDiamondStatus(req: Request, res: Response, next: NextFunction) {
        try {
            const { diamondId } = req.params;
            const diamond = await DiamondService.updateDiamondStatus(diamondId as string, req.body);

            return sendSuccess(res, HTTP_STATUS.OK, "Diamond status updated successfully", diamond);
        } catch (error) {
            next(error);
        }
    }

    static async getDiamonds(req: Request, res: Response, next: NextFunction) {
        try {
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 10;

            // Extract filters from query parameters
            const filters: any = {};

            // 1. Direct equality filters (strings/enums)
            const equalityFilters = [
                "shape", "clarity", "colorType", "whiteColor", "fancyPrimaryColor", "fancySecondaryColor",
                "fancyIntensity", "overtone", "cut", "polish", "symmetry",
                "fluorIntensity", "fluorColor", "lab", "location", "growthType", "availabilityStatus",
                "inscription", "culet", "bgm", "milky", "eyeClean", "shade", "blackInclusion", "treat"
            ];

            equalityFilters.forEach(key => {
                if (req.query[key]) {
                    filters[key] = req.query[key];
                }
            });

            // 2. Range filters (numeric)
            const rangeFields = [
                "carat", "depth", "table", "ratio", "pricePerCt", "totalPrice",
                "measLength", "measWidth", "measHeight", "starLength", "lowerHalfLength",
                "rapPrice", "discount", "crownAngle", "crownHeight", "pavilionAngle", "pavilionHeight"
            ];

            rangeFields.forEach(field => {
                const minKey = `min${field.charAt(0).toUpperCase() + field.slice(1)}`;
                const maxKey = `max${field.charAt(0).toUpperCase() + field.slice(1)}`;
                const fieldValue = req.query[field] as string;

                let min: number | undefined = req.query[minKey] ? parseFloat(req.query[minKey] as string) : undefined;
                let max: number | undefined = req.query[maxKey] ? parseFloat(req.query[maxKey] as string) : undefined;
                let eq: number | undefined;

                if (fieldValue) {
                    // Check for range separators: hyphen (-), en-dash (–), em-dash (—)
                    const parts = fieldValue.split(/[-–—]/);
                    if (parts.length === 2) {
                        const p1 = parseFloat(parts[0].trim());
                        const p2 = parseFloat(parts[1].trim());
                        if (!isNaN(p1)) min = p1;
                        if (!isNaN(p2)) max = p2;
                    } else if (!isNaN(parseFloat(fieldValue))) {
                        eq = parseFloat(fieldValue);
                    }
                }

                if (min !== undefined || max !== undefined || eq !== undefined) {
                    filters[field] = {
                        ...(min !== undefined ? { min } : {}),
                        ...(max !== undefined ? { max } : {}),
                        ...(eq !== undefined ? { eq } : {})
                    };
                }
            });

            // 3. Special filters
            if (req.query.search || req.query.stoneId) {
                filters.search = (req.query.search || req.query.stoneId) as string;
            }
            if (req.query.certificateNumber) filters.certificateNumber = req.query.certificateNumber as string;
            if (req.query.isVisible !== undefined) {
                filters.isVisible = req.query.isVisible === "true";
            }

            const userRole = (req.user as any)?.role?.name;
            const userId = (req.user as any)?._id;
            const result = await DiamondService.getDiamonds(filters, { page, limit }, userRole, userId);

            return sendPaginated(res, HTTP_STATUS.OK, "Diamonds retrieved successfully", result.diamonds, {
                total: result.total,
                page,
                limit,
                totalPages: Math.ceil(result.total / limit),
                hasNext: page < Math.ceil(result.total / limit),
                hasPrev: page > 1
            });
        } catch (error) {
            next(error);
        }
    }
}
