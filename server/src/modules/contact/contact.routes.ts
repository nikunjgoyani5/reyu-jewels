import { Router } from "express";
import { ContactController } from "./contact.controller";
import { authenticate } from "../../middlewares/auth.middleware";
import { isAdmin } from "../../middlewares/permission.middleware";
import { validate } from "../../middlewares/validation.middleware";
import { createContactSchema, getContactsQuerySchema } from "./contact.validation";

const router = Router();

// ================= PUBLIC CONTACT SUBMISSION =================
/**
 * POST /api/v1/contact-us
 * Public endpoint to submit a contact form
 */
router.post("/", validate(createContactSchema), ContactController.createContact);

// ================= ADMIN CONTACT MANAGEMENT =================
// All admin management routes are protected: Authenticated Admin only
router.use(authenticate, isAdmin);

/**
 * GET /api/v1/contact-us
 * Get all contact requests with pagination and filtering
 */
router.get("/", validate(getContactsQuerySchema, "query"), ContactController.getContacts);

/**
 * GET /api/v1/contact-us/:id
 * Get specific contact request details
 */
router.get("/:id", ContactController.getContactDetails);

/**
 * PATCH /api/v1/contact-us/:id/resolve
 * Update the resolution status of a contact request
 */
router.patch("/:id/resolve", ContactController.updateResolveStatus);

export default router;
