import { Router } from "express";
import { WishlistController } from "./wishlist.controller";
import { authenticate } from "../../middlewares/auth.middleware";

const router = Router();

// Toggle wishlist
router.post("/toggle", authenticate, WishlistController.toggle);

// Get wishlist
router.get("/", authenticate, WishlistController.getWishlist);

export default router;