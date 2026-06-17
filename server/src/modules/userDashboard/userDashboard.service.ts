import { Types } from "mongoose";
import Inquiry from "../../models/Inquiry.model";
import { Sale } from "../../models/Order.model";
import SavedSearch from "../../models/SavedSearch.model";
import InquiryBasket from "../../models/InquiryBasket.model";
import Role from "../../models/Role.model";
import User from "../../models/User.model";
import { InquiryItemStatus } from "../../models/constant";

export class UserDashboardService {

  static async getDashboard(userId: string, limit: number) {

    const userObjectId = new Types.ObjectId(userId);

    const [
      statCards,
      savedSearches,
      cartSummary,
      supplierProfile,
      recentInquiries,
      recentOrders
    ] = await Promise.all([
      this.getStats(userObjectId),
      this.getSavedSearches(userObjectId, limit),
      this.getCartSummary(userObjectId),
      this.getSupplier(), 
      this.getRecentInquiries(userObjectId, limit),
      this.getRecentOrders(userObjectId, limit)
    ]);

    return {
      statCards,
      savedSearches,
      cartSummary,
      recentInquiries,
      recentOrders: recentOrders.map(o => ({
        ...o,
        supplierInformation: supplierProfile
      }))
    };
  }

  /* ================= SUPPLIER ================= */

  static async getSupplier() {
    const adminRole = await Role.findOne({ name: "ADMIN" }).lean();
    if (!adminRole) return null;

    const supplier = await User.findOne({ role: adminRole._id })
      .populate({
        path: "profileId",
        select: "fullName -_id"
      })
      .select("profileId")
      .lean();

    return supplier?.profileId || null;
  }

  /* ================= STATS ================= */

  static async getStats(userId: Types.ObjectId) {

    const [inquiries, orders, saved] = await Promise.all([
      Inquiry.countDocuments({ clientId: userId }),
      Sale.countDocuments({ client: userId }),
      SavedSearch.countDocuments({ user: userId })
    ]);

    return [
      { label: "Active Inquiries", count: inquiries },
      { label: "Total Orders", count: orders },
      { label: "Saved Searches", count: saved }
    ];
  }

  /* ================= SAVED SEARCH ================= */

  static async getSavedSearches(userId: Types.ObjectId, limit: number) {

    const searches = await SavedSearch.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return searches.map((s: any) => ({
      id: s._id,
      name: s.name,
      filters: s.filters,
      createdAt: s.createdAt
    }));
  }

  /* ================= CART SUMMARY ================= */

  static async getCartSummary(userId: Types.ObjectId) {

  const cart = await InquiryBasket.findOne({ clientId: userId })
    .populate({
      path: "items.diamondId",
      select: "data.shape data.carat data.color data.clarity data.totalPrice"
    })
    .lean();

  if (!cart) {
    return {
      totalItems: 0,
      totalValue: 0,
      previewItems: []
    };
  }

  /* ---------- Preview Items ---------- */

  const previewItems = cart.items.slice(0, 3).map((item: any) => {

    const diamond = item?.diamondId;
    const d = diamond?.data;

    return {
      id: diamond?._id,
      shape: d?.shape,
      carat: d?.carat,
      color: d?.color,
      clarity: d?.clarity,
      price: d?.totalPrice || 0
    };
  });

  /* ---------- Total Value ---------- */

  const totalValue = cart.items.reduce((sum: number, item: any) => {

    const price = item?.diamondId?.data?.totalPrice || 0;
    const qty = item?.quantity || 1;

    return sum + price * qty;

  }, 0);

  /* ---------- Total Quantity ---------- */

  const totalItems = cart.items.reduce((sum: number, item: any) => {
    return sum + (item.quantity || 1);
  }, 0);

  return {
    totalItems,
    totalValue,
    previewItems
  };
}

  /* ================= RECENT INQUIRIES ================= */

  static async getRecentInquiries(userId: Types.ObjectId, limit: number) {
    const inquiries = await Inquiry.find({ clientId: userId })
        .sort({ createdAt: -1 })
        .limit(limit)
        .populate({
            path: "items.diamondId",
            select: "data.totalPrice"
        })
        .lean();

    return inquiries.map((i: any) => {
        const validItems = i.items?.filter((item: any) => item.diamondId !== null) || [];

        // Total amount calculation
        const totalAmount = validItems.reduce((sum: number, item: any) => {
            const price = item.diamondId?.data?.totalPrice || 0;
            const qty = item.quantity || 1;
            return sum + price * qty;
        }, 0);

        // Count items by status using InquiryItemStatus enum
        const statusCounts = validItems.reduce((acc: Record<InquiryItemStatus, number>, item: any) => {
            const status: InquiryItemStatus = item.status || InquiryItemStatus.PENDING;
            acc[status] = (acc[status] || 0) + 1;
            return acc;
        }, {
            [InquiryItemStatus.PENDING]: 0,
            [InquiryItemStatus.REJECTED]: 0,
            [InquiryItemStatus.ORDERED]: 0,
        });

        return {
            id: i._id,
            inquiryId: i.inquiryId,
            stones: validItems.length,
            totalAmount,
            status: i.status, // overall inquiry status
            date: i.createdAt,
            pendingCount: statusCounts[InquiryItemStatus.PENDING],
            rejectedCount: statusCounts[InquiryItemStatus.REJECTED],
            orderedCount: statusCounts[InquiryItemStatus.ORDERED],
        };
    });
}

  /* ================= RECENT ORDERS ================= */

  static async getRecentOrders(userId: Types.ObjectId, limit: number) {

    const orders = await Sale.find({ client: userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return orders.map((o: any) => {

      const totalQuantity = o.items?.reduce((sum: number, item: any) => {
        return sum + (item.quantity || 1);
      }, 0) || 0;

      return {
        id: o._id,
        orderId: o.orderId,
        status : o.status,
        stones: o.items?.length || 0,  
        qty: totalQuantity,            
        amount: o.totalAmount,
        date: o.createdAt
      };
    });
  }

}