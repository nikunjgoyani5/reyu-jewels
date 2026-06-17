import { Router } from "express";
import { OrderController } from "./order.controller";
import { authenticate } from "../../middlewares/auth.middleware";
import { isAdmin } from "../../middlewares/permission.middleware";
import { validate } from "../../middlewares/validation.middleware";
import { upload } from "../../middlewares/upload.middleware";
import { createOrderFromInquirySchema, orderListQuerySchema, getOrderByIdSchema, uploadInvoiceSchema, resolveIssueSchema, cancelOrderSchema } from "./order.validation";

const router = Router();

// ================= ADMIN ORDER MANAGEMENT =================
// Only admins can place orders from inquiries
router.use(authenticate, isAdmin);

router.post("/from-inquiry", validate(createOrderFromInquirySchema), OrderController.createOrderFromInquiry);
router.get("/", validate(orderListQuerySchema, "query"), OrderController.getOrders);
router.get("/:orderId", validate(getOrderByIdSchema, "params"), OrderController.getOrderById);

// Invoice routes
router.post(
    "/:orderId/invoice",
    validate(uploadInvoiceSchema, "params"),
    upload.single("invoice"),
    OrderController.uploadInvoice
);

router.put(
    "/:orderId/invoice",
    validate(uploadInvoiceSchema, "params"),
    upload.single("invoice"),
    OrderController.updateInvoice
);

// Issue management routes (admin only)
router.patch(
    "/:orderId/resolve",
    validate(resolveIssueSchema, "params"),
    OrderController.resolveIssue
);

router.patch(
    "/:orderId/cancel",
    validate(cancelOrderSchema, "params"),
    OrderController.cancelOrder
);

export default router;
