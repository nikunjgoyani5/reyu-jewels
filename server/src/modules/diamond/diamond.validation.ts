import { z } from "zod";
import {
    AvailabilityStatus,
    DiamondShape,
    DiamondColor,
    FANCY_PRIMARY_COLORS,
    FANCY_SECONDARY_COLORS,
    FancyIntensity,
    Overtone,
    DiamondClarity,
    DiamondGrade,
    Fluorescence,
    DiamondLab,
    GrowthType,
    TreatmentType,
    GIRDLE_OPTIONS,
    GIRDLE_CONDITION,
    YES_NO,
    SHADE_OPTIONS,
    BLACK_INCLUSION,
    CULET_OPTIONS,
    Fluorescence_Color,
    KeyToSymbol,
    DiamondColorType,
} from "../../models/constant";

/**
 * Robustly converts strings like "VERY SLIGHT" or "very slight" to "Very Slight" (Title Case)
 * Handles multi-word strings and trims whitespace.
 */
const toTitleCase = (str: string): string => {
    if (!str) return str;
    const result = str
        .trim()
        .toLowerCase()
        .split(/([_\s-]+)/)
        .map((part) => {
            if (/[_\s-]+/.test(part)) return part;
            return part.charAt(0).toUpperCase() + part.slice(1);
        })
        .join("");
    // console.log(`toTitleCase: "${str}" -> "${result}"`);
    return result;
};

/**
 * Specifically for enums that are all-caps in constant.ts but title-case in strings
 * or just need uppercase (like CVD, HPHT).
 */
const toProperGrowthType = (str: string): string => {
    if (!str) return str;
    const upper = str.trim().toUpperCase();
    if (upper === "CVD" || upper === "HPHT") return upper;
    return toTitleCase(str);
};

const toProperLab = (str: string): string => {
    if (!str) return str;
    const upper = str.trim().toUpperCase();
    if (["GIA", "IGI", "HRD", "MOX"].includes(upper)) return upper;
    return toTitleCase(str);
};

const diamondObjectSchema = z.object({
    nonCertified: z.preprocess((val) => val === "true" || val === true, z.boolean()).optional().default(false),
    certificateNumber: z.string().optional(),
    lab: z.preprocess((val) => {
        const processed = typeof val === "string" && val.trim() ? toProperLab(val) : val;
        return processed;
    }, z.nativeEnum(DiamondLab)),
    stoneId: z.string().min(1, "Stone ID is required"),
    availabilityStatus: z.preprocess((val) => {
        const processed = typeof val === "string" && val.trim() ? toTitleCase(val) : val;
        return processed;
    }, z.nativeEnum(AvailabilityStatus)).default(AvailabilityStatus.AVAILABLE),

    shape: z.preprocess((val) => (typeof val === "string" && val.trim() ? toTitleCase(val) : val), z.nativeEnum(DiamondShape)),
    carat: z.coerce.number().positive("Carat must be positive"),
    colorType: z.preprocess((val) => (typeof val === "string" && val.trim() ? toTitleCase(val) : val), z.nativeEnum(DiamondColorType)).default(DiamondColorType.WHITE),

    // color: z.preprocess((val) => (typeof val === "string" && val.trim() ? val.trim().toUpperCase() : undefined), z.nativeEnum(DiamondColor).optional()),
    whiteColor: z.preprocess((val) => (typeof val === "string" && val.trim() ? val.trim().toUpperCase() : undefined), z.nativeEnum(DiamondColor).optional()),

    fancyPrimaryColor: z.preprocess((val) => (typeof val === "string" && val.trim() ? toTitleCase(val) : undefined), z.nativeEnum(FANCY_PRIMARY_COLORS).optional()),
    fancySecondaryColor: z.preprocess((val) => (typeof val === "string" && val.trim() ? toTitleCase(val) : undefined), z.nativeEnum(FANCY_SECONDARY_COLORS).optional()),
    fancyIntensity: z.preprocess((val) => (typeof val === "string" && val.trim() ? toTitleCase(val) : undefined), z.nativeEnum(FancyIntensity).optional()),
    overtone: z.preprocess((val) => (typeof val === "string" && val.trim() ? toTitleCase(val) : undefined), z.nativeEnum(Overtone).optional()),

    clarity: z.preprocess((val) => (typeof val === "string" && val.trim() ? val.trim().toUpperCase() : val), z.nativeEnum(DiamondClarity)),
    cut: z.preprocess((val) => (typeof val === "string" && val.trim() ? toTitleCase(val) : val), z.nativeEnum(DiamondGrade)),
    polish: z.preprocess((val) => (typeof val === "string" && val.trim() ? toTitleCase(val) : val), z.nativeEnum(DiamondGrade)),
    symmetry: z.preprocess((val) => (typeof val === "string" && val.trim() ? toTitleCase(val) : val), z.nativeEnum(DiamondGrade)),

    fluorIntensity: z.preprocess((val) => (typeof val === "string" && val.trim() ? toTitleCase(val) : val === "" ? Fluorescence.NONE : val), z.nativeEnum(Fluorescence)).default(Fluorescence.NONE),
    fluorColor: z.preprocess((val) => (typeof val === "string" && val.trim() ? toTitleCase(val) : undefined), z.nativeEnum(Fluorescence_Color)).optional(),
    keyToSymbol: z.preprocess((val) => {
        let items: any[] = [];
        if (typeof val === "string") {
            const trimmed = val.trim();
            if (!trimmed || trimmed === "[]") return [];
            
            // Handle JSON stringified array (common in multipart/form-data)
            if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
                try {
                    items = JSON.parse(trimmed);
                } catch (e) {
                    // Fallback to splitting if not valid JSON
                    items = trimmed.split(/[,;/]/);
                }
            } else {
                // Split by comma, semicolon, or slash
                items = trimmed.split(/[,;/]/);
            }
        } else if (Array.isArray(val)) {
            items = val;
        } else {
            return val;
        }

        // Case-insensitive matching against KeyToSymbol enum
        const enumValues = Object.values(KeyToSymbol);
        return items
            .map(item => {
                if (typeof item !== 'string') return item;
                const normalized = item.trim().toLowerCase();
                const match = enumValues.find(v => v.toLowerCase() === normalized);
                return match || item; // Return matched enum value or original (to let Zod throw error if invalid)
            })
            .filter(item => item !== '');
    }, z.array(z.nativeEnum(KeyToSymbol)).optional().default([])),
    heartAndArrow: z.preprocess((val) => val === "true" || val === true, z.boolean()).optional(),

    depth: z.coerce.number(),
    table: z.coerce.number(),
    ratio: z.preprocess((val) => (val === "" ? undefined : val), z.coerce.number().optional()),

    pricePerCt: z.coerce.number().positive("Price per carat must be positive"),
    discount: z.coerce.number().min(0).max(100),

    certificateUrl: z.preprocess((val) => (val === "" ? undefined : val), z.string().url("Invalid certificate URL").optional()),
    images: z.preprocess(
        (val) => {
            if (typeof val === "string") {
                if (val.trim() && val.startsWith("http")) return [val.trim()];
                return [];
            }
            if (Array.isArray(val)) {
                return val.filter(v => typeof v === 'string' && v.trim() !== '' && v.startsWith("http"));
            }
            return [];
        },
        z.array(z.string().url()).max(5, "Maximum 5 images allowed")
    ),
    video: z.preprocess((val) => (val === "" ? undefined : val), z.string().url().optional()),

    location: z.string().min(1, "Location is required"),
    inscription: z.string().min(1, "Inscription is required"),
    comments: z.string().optional(),

    // Physical Properties
    girdleMin: z.preprocess((val) => (typeof val === "string" && val.trim() ? toTitleCase(val) : val === "" ? GIRDLE_OPTIONS.NONE : val), z.nativeEnum(GIRDLE_OPTIONS)).default(GIRDLE_OPTIONS.NONE),
    girdleMax: z.preprocess((val) => (typeof val === "string" && val.trim() ? toTitleCase(val) : val === "" ? GIRDLE_OPTIONS.NONE : val), z.nativeEnum(GIRDLE_OPTIONS)).default(GIRDLE_OPTIONS.NONE),
    girdleCondition: z.preprocess((val) => {
        if (typeof val === "string") {
            if (!val.trim()) return GIRDLE_CONDITION.NONE;
            return toTitleCase(val);
        }
        return val;
    }, z.nativeEnum(GIRDLE_CONDITION)).default(GIRDLE_CONDITION.NONE),
    girdlePercentage: z.string().optional(),
    crownAngle: z.preprocess((val) => (val === "" ? undefined : val), z.coerce.number().optional()),
    crownHeight: z.preprocess((val) => (val === "" ? undefined : val), z.coerce.number().optional()),
    pavilionAngle: z.preprocess((val) => (val === "" ? undefined : val), z.coerce.number().optional()),
    pavilionHeight: z.preprocess((val) => (val === "" ? undefined : val), z.coerce.number().optional()),
    culet: z.preprocess((val) => (typeof val === "string" && val.trim() ? toTitleCase(val) : undefined), z.nativeEnum(CULET_OPTIONS).optional()),
    measLength: z.coerce.number(),
    measWidth: z.coerce.number(),
    measHeight: z.coerce.number(),
    starLength: z.preprocess((val) => (val === "" ? undefined : val), z.coerce.number().optional()),
    lowerHalfLength: z.preprocess((val) => (val === "" ? undefined : val), z.coerce.number().optional()),
    rapPrice: z.coerce.number(),
    bgm: z.preprocess((val) => (typeof val === "string" && val.trim() ? toTitleCase(val) : undefined), z.nativeEnum(YES_NO)).optional(),
    milky: z.preprocess((val) => (typeof val === "string" && val.trim() ? toTitleCase(val) : undefined), z.nativeEnum(YES_NO)).optional(),
    eyeClean: z.preprocess((val) => (typeof val === "string" && val.trim() ? toTitleCase(val) : undefined), z.nativeEnum(YES_NO)).optional(),
    shade: z.preprocess((val) => (typeof val === "string" && val.trim() ? toTitleCase(val) : undefined), z.nativeEnum(SHADE_OPTIONS)).optional(),
    blackInclusion: z.preprocess((val) => (typeof val === "string" && val.trim() ? toTitleCase(val) : undefined), z.nativeEnum(BLACK_INCLUSION)).optional(),
    description: z.string().optional(),
    treat: z.preprocess((val) => (typeof val === "string" && val.trim() ? toTitleCase(val) : undefined), z.nativeEnum(TreatmentType)).optional(),
    growthType: z.preprocess((val) => (typeof val === "string" && val.trim() ? toProperGrowthType(val) : val), z.nativeEnum(GrowthType)),
    isVisible: z.preprocess((val) => val === "true" || val === true, z.boolean()).optional(),
});

const syncWhiteColor = (data: any) => {
    // Sync whiteColor to color
    if (data.colorType === DiamondColorType.WHITE && data.whiteColor && !data.colorType) {
        data.colorType = data.whiteColor;
    }
    return data;
};

export const baseDiamondSchema = diamondObjectSchema.transform(syncWhiteColor);

export const createDiamondSchema = baseDiamondSchema.superRefine((data, ctx) => {
    if (!data.nonCertified) {
        if (!data.certificateNumber || data.certificateNumber.trim() === "") {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Certificate number is required for certified diamonds",
                path: ["certificateNumber"],
            });
        }
        if (!data.certificateUrl || data.certificateUrl.trim() === "") {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Certificate URL is required for certified diamonds",
                path: ["certificateUrl"],
            });
        }
    }

    if (data.colorType === DiamondColorType.WHITE) {
        if (!data.colorType && !data.whiteColor) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Color (D-Z) is mandatory for White diamonds",
                path: ["colorType"],
            });
        }
    } else if (data.colorType === DiamondColorType.FANCY) {
        if (!data.fancyPrimaryColor) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Fancy Primary Color is mandatory for Fancy diamonds",
                path: ["fancyPrimaryColor"],
            });
        }
        if (!data.fancyIntensity) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Intensity is mandatory for Fancy diamonds",
                path: ["fancyIntensity"],
            });
        }
    }
});

export const updateDiamondStatusSchema = z.object({
    availabilityStatus: z.nativeEnum(AvailabilityStatus).optional(),
    isVisible: z.preprocess((val) => val === "true" || val === true, z.boolean()).optional(),
}).refine(data => data.availabilityStatus !== undefined || data.isVisible !== undefined, {
    message: "At least one of status or isVisible must be provided",
});

export const updateDiamondSchema = diamondObjectSchema.partial().extend({
    // Override strict fields for updates so empty strings don't crash Enum validation
    cut: z.preprocess((val) => (typeof val === "string" && !val.trim() ? undefined : val), diamondObjectSchema.shape.cut.optional()),
    polish: z.preprocess((val) => (typeof val === "string" && !val.trim() ? undefined : val), diamondObjectSchema.shape.polish.optional()),
    symmetry: z.preprocess((val) => (typeof val === "string" && !val.trim() ? undefined : val), diamondObjectSchema.shape.symmetry.optional()),

    girdleMin: z.preprocess((val) => (typeof val === "string" && (!val.trim() || val.toUpperCase() === "NONE") ? undefined : val), diamondObjectSchema.shape.girdleMin.optional()),
    girdleMax: z.preprocess((val) => (typeof val === "string" && (!val.trim() || val.toUpperCase() === "NONE") ? undefined : val), diamondObjectSchema.shape.girdleMax.optional()),
    girdleCondition: z.preprocess((val) => (typeof val === "string" && (!val.trim() || val.toUpperCase() === "NONE") ? undefined : val), diamondObjectSchema.shape.girdleCondition.optional()),

    milky: z.preprocess((val) => (typeof val === "string" && (!val.trim() || val.toUpperCase() === "NONE") ? undefined : val), diamondObjectSchema.shape.milky.optional()),
    culet: z.preprocess((val) => (typeof val === "string" && (!val.trim() || val.toUpperCase() === "NONE") ? undefined : val), diamondObjectSchema.shape.culet.optional()),
    bgm: z.preprocess((val) => (typeof val === "string" && (!val.trim() || val.toUpperCase() === "NONE") ? undefined : val), diamondObjectSchema.shape.bgm.optional()),
    eyeClean: z.preprocess((val) => (typeof val === "string" && (!val.trim() || val.toUpperCase() === "NONE") ? undefined : val), diamondObjectSchema.shape.eyeClean.optional()),
    shade: z.preprocess((val) => (typeof val === "string" && (!val.trim() || val.toUpperCase() === "NONE") ? undefined : val), diamondObjectSchema.shape.shade.optional()),
    blackInclusion: z.preprocess((val) => (typeof val === "string" && (!val.trim() || val.toUpperCase() === "NONE") ? undefined : val), diamondObjectSchema.shape.blackInclusion.optional())
}).transform(syncWhiteColor);

export type CreateDiamondInput = z.infer<typeof createDiamondSchema>;
export type UpdateDiamondInput = z.infer<typeof updateDiamondSchema>;
