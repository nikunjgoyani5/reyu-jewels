import { Router } from "express";
import { DashboardController } from "./dashboard.controller";
import { authenticate } from "../../middlewares/auth.middleware";
import { isAdmin } from "../../middlewares/permission.middleware";
import { validate } from "../../middlewares/validation.middleware";
import { dashboardDateSchema } from "./dashboard.validation";

const router = Router();

// Dashboard Summary (Admin Protected)
router.get("/", authenticate, isAdmin, validate(dashboardDateSchema, "query"), DashboardController.getDashboardSummary);

export default router;
