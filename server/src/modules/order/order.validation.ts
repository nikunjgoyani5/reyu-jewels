import { z } from "zod";

export const createOrderFromInquirySchema = z.object({
    inquiryId: z.string().min(1, "Inquiry ID is required"),
    selectedItems: z.array(z.object({
        diamondId: z.string().min(1, "Diamond ID is required"),
        quantity: z.number().min(1, "Quantity must be at least 1"),
        pricePerCarat: z.number().optional(),
        finalPrice: z.number().optional()
    })).min(1, "At least one diamond must be selected")
});

export type CreateOrderFromInquiryInput = z.infer<typeof createOrderFromInquirySchema>;

export const orderListQuerySchema = z.object({
    page: z.preprocess((val) => parseInt(val as string, 10) || 1, z.number().min(1)).default(1),
    limit: z.preprocess((val) => parseInt(val as string, 10) || 10, z.number().min(1).max(100)).default(10),
    search: z.string().optional(),
    sortBy: z.string().default("soldAt"),
    sortOrder: z.enum(["asc", "desc"]).default("desc"),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    minAmount: z.preprocess((val) => Number(val), z.number()).optional(),
    maxAmount: z.preprocess((val) => Number(val), z.number()).optional(),
    minDiamonds: z.preprocess((val) => Number(val), z.number()).optional(),
    maxDiamonds: z.preprocess((val) => Number(val), z.number()).optional(),
});

export const getOrderByIdSchema = z.object({
    orderId: z.string().min(1, "Order ID is required")
});


export const uploadInvoiceSchema = z.object({
    orderId: z.string().min(1, "Order ID is required"),
    invoiceUrl: z.string().url("Must be a valid URL").optional()
});

export const userOrderListQuerySchema = z.object({
    page: z.preprocess(
        (val) => parseInt(val as string, 10) || 1,
        z.number().min(1)
    ).default(1),

    limit: z.preprocess(
        (val) => parseInt(val as string, 10) || 10,
        z.number().min(1).max(100)
    ).default(10)
});
export const raiseIssueSchema = z.object({
    orderId: z.string().min(1, "Order ID is required"),
    message: z.string().min(10, "Message must be at least 10 characters").max(1000, "Message too long")
});

export const resolveIssueSchema = z.object({
    orderId: z.string().min(1, "Order ID is required")
});

export const cancelOrderSchema = z.object({
    orderId: z.string().min(1, "Order ID is required")
});

export type OrderListQueryInput = z.infer<typeof orderListQuerySchema>;
export type GetOrderByIdInput = z.infer<typeof getOrderByIdSchema>;
export type UploadInvoiceInput = z.infer<typeof uploadInvoiceSchema>;
export type RaiseIssueInput = z.infer<typeof raiseIssueSchema>;
export type ResolveIssueInput = z.infer<typeof resolveIssueSchema>;
export type CancelOrderInput = z.infer<typeof cancelOrderSchema>;




