import { Router } from "express";
import { AdminController } from "./admin.controller";
import { authenticate } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validation.middleware";
import { updateAdminSchema } from "./admin.validation";
import { registerSchema } from "../auth/auth.validation";
import dashboardRoutes from "./dashboard.routes";

const router = Router();

// ================= ADMIN DASHBOARD =================
router.use("/dashboard", dashboardRoutes);

// ================= CREATE ADMIN =================
// Optional: protect if only superadmin can create
router.post("/create", validate(registerSchema), AdminController.createAdmin);

router.get("/profile", authenticate, AdminController.getAdminProfile);
router.put("/profile", authenticate, validate(updateAdminSchema), AdminController.updateAdminProfile);

export default router;