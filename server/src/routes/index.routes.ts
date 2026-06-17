import { Router } from "express";
import authRoutes from "../modules/auth/auth.routes";
import adminProfileRoutes from "../modules/admin/admin.routes";
import diamondRoutes from "../modules/diamond/diamond.routes";
import inquiryRoutes from "../modules/inquiry/inquiry.routes";
import orderRoutes from "../modules/order/order.routes";
import savedSearchRoutes from "../modules/savedSearch/savedSearch.routes"; // Import saved search routes
import inquiryBasketRoutes from "../modules/inquiryBasket/inquiryBasket.routes"; // Import inquiry basket routes
import wishlistRoutes from "../modules/wishlist/wishlist.routes"; // Import wishlist routes
import userOrderRoutes from "../modules/order/order.user.routes"; // Import user order routes
import userDashboardRoutes from "../modules/userDashboard/userDashboard.routes"; // Import user dashboard routes
import contactRoutes from "../modules/contact/contact.routes"; // Import contact routes

const router = Router();

router.use("/auth", authRoutes);
router.use("/admin", adminProfileRoutes);
router.use("/inquiries", inquiryRoutes);
router.use("/admin/orders", orderRoutes);
router.use("/diamonds", diamondRoutes);
router.use("/saved-searches", savedSearchRoutes); // Import saved search routes
router.use("/inquiry-basket", inquiryBasketRoutes);
router.use("/wishlist", wishlistRoutes); // Import wishlist routes
router.use("/user/orders", userOrderRoutes); // User order routes
router.use("/user/dashboard", userDashboardRoutes); // User dashboard routes
router.use("/contact-us", contactRoutes); // Register contact routes
export default router;
