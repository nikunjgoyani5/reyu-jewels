import { Router } from "express";
import inquiryBasketController from "./inquiryBasket.controller";
import { validate } from "../../middlewares/validation.middleware";
import { authenticate } from "../../middlewares/auth.middleware";

import {
  addToBasketSchema,
  removeFromBasketSchema,
  updateQuantitySchema
} from "./inquiryBasket.validation";

const router = Router();

router.use(authenticate);

router.post("/", validate(addToBasketSchema), inquiryBasketController.addToBasket);
router.get("/", inquiryBasketController.getBasket);
router.delete("/clear", inquiryBasketController.clearBasket);
router.delete("/:diamondId", validate(removeFromBasketSchema, "params"), inquiryBasketController.removeFromBasket);
router.patch("/quantity", validate(updateQuantitySchema), inquiryBasketController.updateQuantity);

router.get("/recommendations", inquiryBasketController.getRecommendedDiamonds);

export default router;