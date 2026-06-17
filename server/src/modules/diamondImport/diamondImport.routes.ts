import { Router } from "express";
import { uploadImportFile } from "../../middlewares/importUpload.middleware";

import {DiamondImportController} from "./diamondImport.controller";

const router = Router();


router.post(
  "/upload",
  uploadImportFile,
  DiamondImportController.uploadDiamondFile
);


router.get(
  "/preview/:sessionId",
  DiamondImportController.getPreview
);


router.post(
  "/confirm/:sessionId",
  DiamondImportController.confirmImport
);


router.get(
  "/session/:sessionId",
  DiamondImportController.getSessionDetails
);


router.post(
  "/cancel/:sessionId",
  DiamondImportController.cancelImport
);


router.get(
  "/history",
  DiamondImportController.getImportHistory
);

export default router;
