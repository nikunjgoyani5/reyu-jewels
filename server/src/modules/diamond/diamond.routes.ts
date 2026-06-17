import { Router } from "express";
import { DiamondController } from "./diamond.controller";
import { authenticate } from "../../middlewares/auth.middleware";
import { isAdmin } from "../../middlewares/permission.middleware";
import { uploadDiamondMedia } from "../../middlewares/upload.middleware";
import { validate } from "../../middlewares/validation.middleware";
import { createDiamondSchema, updateDiamondSchema, updateDiamondStatusSchema } from "./diamond.validation";
import { mergeDiamondMedia } from "../../middlewares/diamondMedia.middleware";

import diamondImportRoutes from "../diamondImport/diamondImport.routes";

const router = Router();

// User Access
router.get("/filter-config", authenticate ,DiamondController.getFilterConfig);
router.get("/", authenticate ,DiamondController.getDiamonds);
router.get("/share/:diamondId", DiamondController.getSharePreview);
router.get("/:diamondId", DiamondController.getDiamond);

router.use(authenticate, isAdmin);

// Only Admins can create diamonds manually
router.use("/import", diamondImportRoutes);
router.post("/", uploadDiamondMedia, mergeDiamondMedia, validate(createDiamondSchema), DiamondController.createDiamond);
router.put("/:diamondId", uploadDiamondMedia, mergeDiamondMedia, validate(updateDiamondSchema), DiamondController.updateDiamond);
router.patch("/status/:diamondId", validate(updateDiamondStatusSchema), DiamondController.updateDiamondStatus);
router.delete("/:diamondId", DiamondController.deleteDiamond);


export default router;
