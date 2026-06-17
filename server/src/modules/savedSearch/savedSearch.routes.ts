// routes/savedSearch.routes.ts
import { Router } from "express";
import { SavedSearchController } from "./savedSearch.controller";
import { authenticate } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validation.middleware";
import { createSavedSearchSchema, updateSavedSearchSchema , deleteSavedSearchSchema} from "./savedSearch.validation";

const router = Router();
const controller = new SavedSearchController();

router.use(authenticate); // user must be logged in

// Create a new saved search
router.post("/", validate(createSavedSearchSchema), controller.create);

// Update a saved search
router.patch("/:savedSearchId", controller.update);

// List saved searches
router.get("/", controller.list);

// Get single saved search
router.get("/:savedSearchId", controller.get);

router.delete(
  "/:savedSearchId",
  controller.delete.bind(controller)
);

export default router;