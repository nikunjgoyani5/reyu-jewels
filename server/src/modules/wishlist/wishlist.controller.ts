import { Request, Response } from "express";
import { WishlistService } from "./wishlist.service";
import { getWishlistQuerySchema, toggleWishlistSchema } from "./wishlist.validation";
import { sendPaginated, sendSuccess } from "../../utils/apiResponse";

export class WishlistController {

  /**
   * Toggle Wishlist (Add / Remove)
   */
  static async toggle(req: Request, res: Response, next: Function) {
    try {
      const { diamondId } = toggleWishlistSchema.parse(req.body);
      const userId = req.user?._id?.toString();
      if (!userId) throw new Error("User not authenticated");

      const result = await WishlistService.toggle(userId, diamondId);

      return sendSuccess(
        res,
        200,
        `Diamond ${result.action} successfully`,
        result
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get User Wishlist (Paginated)
   */
  static async getWishlist(req: Request, res: Response, next: Function) {
    try {
      const userId = req.user?._id?.toString();
      if (!userId) throw new Error("User not authenticated");

      const { page, limit } = getWishlistQuerySchema.parse(req.query);

      const result = await WishlistService.getWishlist(userId, page, limit);

      return sendPaginated(
        res,
        200,
        "Wishlist fetched successfully",
        result.items,
        {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
        }
      );
    } catch (error) {
      next(error);
    }
  }
}