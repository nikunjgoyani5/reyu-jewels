import { Types } from "mongoose";
import Wish from "../../models/Wish.model";

export class WishlistService {
  /**
   * Toggle a diamond in the user's wishlist
   */
  static async toggle(userId: string, diamondId: string) {
    if (!Types.ObjectId.isValid(userId) || !Types.ObjectId.isValid(diamondId)) {
      throw new Error("Invalid userId or diamondId");
    }

    const userObjectId = new Types.ObjectId(userId);
    const diamondObjectId = new Types.ObjectId(diamondId);

    // Find the user's wishlist document
    let wish = await Wish.findOne({ userId: userObjectId });

    if (wish) {
      const exists = wish.diamonds.some(d => d.diamondId.equals(diamondObjectId));

      if (exists) {
        // Remove diamond
        await Wish.updateOne(
          { userId: userObjectId },
          { $pull: { diamonds: { diamondId: diamondObjectId } } }
        );
        console.log(`Removed diamond ${diamondId} from user ${userId}'s wishlist`);
        return { action: "removed", diamondId };
      } else {
        // Add diamond
        await Wish.updateOne(
          { userId: userObjectId },
          { $push: { diamonds: { diamondId: diamondObjectId } } }
        );
        console.log(`Added diamond ${diamondId} to user ${userId}'s wishlist`);
        return { action: "added", diamondId };
      }
    }

    // Create wishlist document if none exists
    wish = await Wish.create({
      userId: userObjectId,
      diamonds: [{ diamondId: diamondObjectId }],
    });

    console.log(`Created wishlist for user ${userId} and added diamond ${diamondId}`);
    return { action: "added", wish };
  }

  /**
   * Get wishlist for a user (with pagination)
   */
 static async getWishlist(userId: string, page: number = 1, limit: number = 10) {
    if (!Types.ObjectId.isValid(userId)) {
      throw new Error("Invalid userId");
    }

    const userObjectId = new Types.ObjectId(userId);
    const skip = (page - 1) * limit;

    const result = await Wish.aggregate([
      { $match: { userId: userObjectId } },
      {
        $project: {
          total: { $size: "$diamonds" },
          items: { $slice: ["$diamonds", skip, limit] },
        },
      },
    ]);

    if (result.length === 0) {
      return { items: [], total: 0, page, limit, totalPages: 0 };
    }

    const { items, total } = result[0];

    // ✅ populate ONLY items
    const populatedItems = await Wish.populate(items, {
      path: "diamondId",
      model: "Diamond",
      select:
        "data.name data.stoneId data.shape data.carat data.colorType data.whiteColor data.fancyPrimaryColor data.fancyIntensity data.clarity data.cut data.totalPrice data.certificateNumber data.images",
    });

    const totalPages = Math.ceil(total / limit);

    return {
      items: populatedItems || [],
      total,
      page,
      limit,
      totalPages,
    };
  }
}
