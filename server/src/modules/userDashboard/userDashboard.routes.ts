import { Router } from "express";
import { UserDashboardController } from "./userDashboard.controller";
import { validate } from "../../middlewares/validation.middleware"

import { userDashboardValidation } from "./userDashboard.validation";
import { authenticate } from "../../middlewares/auth.middleware";

const router = Router();

router.get(
  "/",
  authenticate,
   validate(userDashboardValidation.query, "query"),
  UserDashboardController.getDashboard
);

export default router;