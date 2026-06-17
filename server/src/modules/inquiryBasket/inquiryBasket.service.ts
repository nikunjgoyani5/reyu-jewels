import InquiryBasket from "../../models/InquiryBasket.model";
import Diamond from "../../models/Diamond.model";
import { Types } from "mongoose";
import Wish from "../../models/Wish.model";
import { AppError } from "../../utils/appError";
import { HTTP_STATUS } from "../../constants/index";

class InquiryBasketService {

  /**
   * Add diamond to basket
   */
  async addToBasket(
    userId: string,
    diamondId: string,
    quantity: number = 1
  ) {
    if (quantity <= 0) {
      throw new AppError(
        "Quantity must be greater than 0",
        HTTP_STATUS.BAD_REQUEST,
        "INVALID_QUANTITY"
      );
    }

    const diamond: any = await Diamond.findById(diamondId).lean();

    if (!diamond) {
      throw new AppError(
        "Diamond not found",
        HTTP_STATUS.NOT_FOUND,
        "DIAMOND_NOT_FOUND"
      );
    }

    // ✅ Check availability status
    if (diamond?.data?.availabilityStatus !== "Available") {
      throw new AppError(
        "Diamond is not available for adding to basket",
        HTTP_STATUS.BAD_REQUEST,
        "DIAMOND_NOT_AVAILABLE"
      );
    }

    let basket = await InquiryBasket.findOne({ clientId: userId });

    if (!basket) {
      basket = await InquiryBasket.create({
        clientId: userId,
        items: []
      });
    }

    const existingItem = basket.items.find(
      (item) => item.diamondId.toString() === diamondId
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      basket.items.push({
        diamondId: new Types.ObjectId(diamondId),
        quantity,
        addedAt: new Date(),
        priceSnapshot: {
          pricePerCarat: diamond?.data?.pricePerCt ?? 0,
          totalPrice: diamond?.data?.totalPrice ?? 0,
          totalCarat: diamond?.data?.carat ?? 0
        }
      });
    }

    await basket.save();

    return basket;
  }

  /**
   * Get basket items
   * Includes image + basic diamond details
   */
  async getBasket(userId: string) {

    const basket = await InquiryBasket.findOne({ clientId: userId })
      .populate({
        path: "items.diamondId",
        select:
          "data.images data.shape data.carat data.colorType data.whiteColor data.fancyIntensity data.fancyPrimaryColor data.clarity data.cut data.lab data.pricePerCt"
      });

    if (!basket) {
      return {
        items: [],
        totalPrice: 0
      };
    }

    const items = basket.items.map((item: any) => {
      const diamond = item.diamondId;
      return {
        diamondId: diamond?._id,
        image: diamond?.data?.images?.[0] || null,
        shape: diamond?.data?.shape,
        carat: diamond?.data?.carat,
        colorType: diamond?.data?.colorType,
        whiteColor: diamond?.data?.whiteColor,  
        fancyIntensity: diamond?.data?.fancyIntensity,
        fancyPrimaryColor: diamond?.data?.fancyPrimaryColor,
        pricePerCt: diamond?.data?.pricePerCt,
        color: diamond?.data?.color,
        clarity: diamond?.data?.clarity,
        cut: diamond?.data?.cut,
        lab: diamond?.data?.lab,
        quantity: item.quantity,
        priceSnapshot: {
          pricePerCarat: item.priceSnapshot?.pricePerCarat,
          totalPrice: item.priceSnapshot?.totalPrice,
          totalCarat: item.priceSnapshot?.totalCarat
        }
      };
    });
    const totalPrice = basket.items.reduce((sum: number, item: any) => {
      const price = item.priceSnapshot?.totalPrice || 0;
      return sum + price * item.quantity;
    }, 0);

    return { basketId: basket._id, clientId: basket.clientId, items, totalPrice };
  }

  /**
   * Remove diamond from basket
   */
  async removeFromBasket(userId: string, diamondId: string) {
    if (!Types.ObjectId.isValid(diamondId)) {
      throw new AppError("Invalid diamond id", HTTP_STATUS.BAD_REQUEST, "INVALID_ID");
    }

    const basket = await InquiryBasket.findOne({ clientId: userId });

    if (!basket) {
      throw new AppError("Basket not found", HTTP_STATUS.NOT_FOUND, "BASKET_NOT_FOUND");
    }

    const initialLength = basket.items.length;
    basket.items = basket.items.filter(
      (item) => item.diamondId.toString() !== diamondId
    );

    if (basket.items.length === initialLength) {
      throw new AppError("Diamond not found in basket", HTTP_STATUS.NOT_FOUND, "ITEM_NOT_FOUND");
    }

    await basket.save();
    return basket;
  }

  /**
   * Clear entire basket
   */
  async clearBasket(userId: string) {
    const basket = await InquiryBasket.findOne({ clientId: userId });
    if (!basket) return { message: "Basket already empty", items: [] };

    basket.items = [];
    await basket.save();

    return { message: "Basket cleared successfully" };
  }

  /**
   * Update quantity (increase / decrease)
   */
  async updateQuantity(userId: string, diamondId: string, action: "increase" | "decrease") {
    if (!Types.ObjectId.isValid(diamondId)) {
      throw new AppError("Invalid diamond id", HTTP_STATUS.BAD_REQUEST, "INVALID_ID");
    }

    const basket = await InquiryBasket.findOne({ clientId: userId });
    if (!basket) {
      throw new AppError("Basket not found", HTTP_STATUS.NOT_FOUND, "BASKET_NOT_FOUND");
    }

    const item = basket.items.find((i) => i.diamondId.toString() === diamondId);
    if (!item) {
      throw new AppError("Diamond not in basket", HTTP_STATUS.NOT_FOUND, "ITEM_NOT_FOUND");
    }

    if (action === "increase") item.quantity += 1;
    if (action === "decrease") {
      item.quantity -= 1;
      if (item.quantity <= 0) {
        basket.items = basket.items.filter((i) => i.diamondId.toString() !== diamondId);
      }
    }

    await basket.save();
    return basket;
  }

  /**
   * Get recommended diamonds
   */
  async getRecommendedDiamonds(userId: string) {
    const basket = await InquiryBasket.findOne({ clientId: userId })
      .populate("items.diamondId")
      .lean();

    if (!basket || !basket.items || basket.items.length === 0) return [];

    const basketDiamondIds: string[] = [];
    const conditions: any[] = [];

    basket.items.forEach((item: any) => {
      const diamond = item.diamondId;
      if (!diamond) return;

      basketDiamondIds.push(diamond._id);
      const carat = diamond?.data?.carat;
      conditions.push({
        "data.shape": diamond?.data?.shape,
        "data.carat": { $gte: carat - 0.25, $lte: carat + 0.25 }
      });
    });

    const diamonds = await Diamond.find({
      _id: { $nin: basketDiamondIds },
      $or: conditions
    })
      .select(
        "data.images data.shape data.carat data.colorType data.whiteColor data.fancyIntensity data.fancyPrimaryColor data.clarity data.cut data.lab data.pricePerCt data.totalPrice"
      )
      .lean();

    const basketDiamonds = basket.items.map((i: any) => i.diamondId).filter(Boolean);

    const scoredDiamonds = diamonds.map((diamond: any) => {
      let score = 0;
      basketDiamonds.forEach((b: any) => {
        if (diamond?.data?.shape === b?.data?.shape) score += 3;
        if (diamond?.data?.whiteColor === b?.data?.whiteColor) score += 2;
        if (diamond?.data?.fancyIntensity === b?.data?.fancyIntensity) score += 2;
        if (diamond?.data?.fancyPrimaryColor === b?.data?.fancyPrimaryColor) score += 2;
        if (diamond?.data?.clarity === b?.data?.clarity) score += 2;
        if (diamond?.data?.cut === b?.data?.cut) score += 1;
        if (diamond?.data?.lab === b?.data?.lab) score += 1;

        const diff = Math.abs(diamond?.data?.carat - b?.data?.carat);
        if (diff <= 0.05) score += 3;
        else if (diff <= 0.10) score += 2;
        else if (diff <= 0.20) score += 1;
      });

      return { ...diamond, score };
    });

    const wishSet = new Set();
    const userWish = await Wish.findOne({ userId }).select("diamonds.diamondId").lean();
    if (userWish && Array.isArray(userWish.diamonds)) {
      userWish.diamonds.forEach((w: any) => {
        if (w.diamondId) wishSet.add(w.diamondId.toString());
      });
    }

    const finalDiamonds = scoredDiamonds.map((diamond: any) => {
      return {
        diamondId: diamond._id,
        image: diamond?.data?.images?.[0] || null,
        shape: diamond?.data?.shape,
        carat: diamond?.data?.carat,
        whiteColor: diamond?.data?.whiteColor,
        fancyIntensity: diamond?.data?.fancyIntensity,
        fancyPrimaryColor: diamond?.data?.fancyPrimaryColor,
        clarity: diamond?.data?.clarity,
        cut: diamond?.data?.cut,
        lab: diamond?.data?.lab,
        pricePerCarat: diamond?.data?.pricePerCt,
        totalPrice: diamond?.data?.totalPrice,
        score: diamond.score,
        isWishlisted: wishSet.has(diamond._id.toString())
      };
    });

    return finalDiamonds.sort((a, b) => b.score - a.score).slice(0, 6);
  }
}

export default new InquiryBasketService();