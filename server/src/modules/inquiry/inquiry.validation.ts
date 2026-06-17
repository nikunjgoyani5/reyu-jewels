import { z } from "zod";
import { InquiryItemStatus } from "../../models/constant";


export const getInquiriesQuerySchema = z.object({
    page: z.string().optional().transform(val => val ? parseInt(val) : 1),
    limit: z.string().optional().transform(val => val ? parseInt(val) : 10),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    customerName: z.string().optional(),
    search: z.string().optional(), // <-- New: search by name, company, or inquiry ID
    sortBy: z.string().optional().default("createdAt"),
    sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),

    // New numeric filters
    minAmount: z.string().optional().transform(val => val ? parseFloat(val) : undefined),
    maxAmount: z.string().optional().transform(val => val ? parseFloat(val) : undefined),
    minDiamonds: z.string().optional().transform(val => val ? parseInt(val) : undefined),
    maxDiamonds: z.string().optional().transform(val => val ? parseInt(val) : undefined),
});


export const createInquirySchema = z.object({
    items: z.array(z.object({
        diamondId: z.string(),
        quantity : z.number().optional().default(1),
    })).optional(),
    useBasket: z.boolean().optional().default(false),
    message: z.string().max(1000).optional(),
}).refine(data => data.useBasket || (data.items && data.items.length > 0), {
    message: "Either items must be provided or useBasket must be true",
    path: ["items"]
});

export const updateInquiryItemStatusSchema = z.object({
  status: z.nativeEnum(InquiryItemStatus).catch(() => InquiryItemStatus[Object.keys(InquiryItemStatus)[0] as keyof typeof InquiryItemStatus]),
  updateInventory: z.boolean().optional().default(true), // optional, default true
});

export type GetInquiriesQuery = z.infer<typeof getInquiriesQuerySchema>;
export type CreateInquiryInput = z.infer<typeof createInquirySchema>;
