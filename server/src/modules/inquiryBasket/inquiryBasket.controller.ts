import { Request, Response, NextFunction } from "express";
import inquiryBasketService from "./inquiryBasket.service";
import { sendSuccess, sendError } from "../../utils/apiResponse";

class InquiryBasketController {

  /**
   * Add diamond to basket
   */
  async addToBasket(req: Request, res: Response , next : NextFunction) {

    try {

      const userId = (req as any).user.id;
      const { diamondId, quantity } = req.body;

      const basket = await inquiryBasketService.addToBasket(
        userId,
        diamondId,
        quantity
      );

      return sendSuccess(
        res,
        200,
        "Diamond added to basket successfully",
        basket
      );

    } catch (error: any) {
      next(error);

    }
  }


  /**
   * Get basket
   */
  async getBasket(req: Request, res: Response , next : NextFunction) {

    try {

      const userId = (req as any).user.id;

      const basket = await inquiryBasketService.getBasket(userId);

      return sendSuccess(
        res,
        200,
        "Basket fetched successfully",
        basket
      );

    } catch (error: any) {
      next(error);    
    }
  }


  /**
   * Remove diamond from basket
   */
  async removeFromBasket(req: Request, res: Response , next : NextFunction) {

    try {

      const userId = (req as any).user.id;
      const  diamondId  = req.params.diamondId as string;

      const basket = await inquiryBasketService.removeFromBasket(
        userId,
        diamondId
      );

      return sendSuccess(
        res,
        200,
        "Diamond removed from basket",
        basket
      );

    } catch (error: any) {
      next(error);
    }
  }


  /**
   * Clear basket
   */
  async clearBasket(req: Request, res: Response , next : NextFunction) {

    try {

      const userId = (req as any).user.id;

      const result = await inquiryBasketService.clearBasket(userId);
      return sendSuccess(res, 200, "Basket cleared successfully", result);
    } catch (error: any) {
      next(error);
    }
  }

  async updateQuantity(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const { diamondId, action } = req.body;

      const basket = await inquiryBasketService.updateQuantity(userId, diamondId, action);

      return sendSuccess(res, 200, "Basket quantity updated successfully", basket);
    } catch (error: any) {
      next(error);
    }
  }

  async getRecommendedDiamonds(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const diamonds = await inquiryBasketService.getRecommendedDiamonds(userId);
      return sendSuccess(res, 200, "Recommended diamonds fetched successfully", diamonds);
    } catch (error: any) {
      next(error);
    }
  }
}


export default new InquiryBasketController();