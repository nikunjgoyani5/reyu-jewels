import { Router } from "express";
import { InquiryController } from "./inquiry.controller";
import { authenticate } from "../../middlewares/auth.middleware";
import { isAdmin } from "../../middlewares/permission.middleware";
import { uploadInvoice } from "../../middlewares/upload.middleware";
import { validate } from "../../middlewares/validation.middleware";
import { createInquirySchema, getInquiriesQuerySchema, updateInquiryItemStatusSchema } from "./inquiry.validation";

const router = Router();

// ================= USER INQUIRY SUBMISSION =================
router.post("/", authenticate, validate(createInquirySchema), InquiryController.createInquiry);
router.get("/recent", authenticate, InquiryController.getRecentInquiries);
router.get("/my/:inquiryId", authenticate, InquiryController.getUserInquiryDetails);

// ================= ADMIN INQUIRY MANAGEMENT =================
// All inquiry management routes are protected: Admin only
router.use(authenticate, isAdmin);

router.get("/", validate(getInquiriesQuerySchema, "query"), InquiryController.getInquiries);
router.get("/:inquiryId", InquiryController.getInquiryDetails);
router.patch(
    "/:inquiryId/items/:diamondId/status",
    authenticate,
    isAdmin,
    validate(updateInquiryItemStatusSchema, "body"),
    InquiryController.updateInquiryDiamondStatus
);

export default router;
