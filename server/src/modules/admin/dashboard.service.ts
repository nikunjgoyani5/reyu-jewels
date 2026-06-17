import Diamond from "../../models/Diamond.model";
import Inquiry from "../../models/Inquiry.model";
import { Sale } from "../../models/Order.model";
import { AvailabilityStatus } from "../../models/constant";
import logger from "../../utils/logger";
import { 
  startOfDay, 
  endOfDay, 
  subDays, 
  format, 
  startOfMonth, 
  endOfMonth, 
  addMonths, 
  subMonths 
} from "date-fns";

export class DashboardService {
    /**
     * Get summary metrics for the dashboard cards
     */
    static async getStats(queriedStatus?: string) {
        const today = new Date();
        const startOfToday = startOfDay(today);
        const endOfToday = endOfDay(today);

        const queries: any[] = [
            // Total Stock (All available/visible items)
            Diamond.aggregate([
                { $match: { "data.isVisible": { $ne: false } } },
                { 
                    $group: { 
                        _id: null, 
                        count: { $sum: 1 },
                        totalValue: { $sum: { $toDouble: "$data.totalPrice" } } 
                    } 
                }
            ]),
            // On-Hold
            Diamond.aggregate([
                { $match: { "data.availabilityStatus": AvailabilityStatus.ON_HOLD } },
                { $group: { 
                    _id: null, 
                    count: { $sum: 1 }, 
                    totalValue: { $sum: { $toDouble: "$data.totalPrice" } } 
                } 
            }
            ]),
            // Sold
            Diamond.aggregate([
                { $match: { "data.availabilityStatus": AvailabilityStatus.SOLD } },
                { $group: { 
                    _id: null, 
                    count: { $sum: 1 }, 
                    totalValue: { $sum: { $toDouble: "$data.totalPrice" } } 
                } 
            }
            ]),
            // Inquiries Today
            Inquiry.countDocuments({
                createdAt: { $gte: startOfToday, $lte: endOfToday }
            })
        ];

        // Specific status if provided
        if (queriedStatus) {
            queries.push(
                Diamond.aggregate([
                    { $match: { "data.availabilityStatus": queriedStatus } },
                    { $group: { _id: null, count: { $sum: 1 }, totalValue: { $sum: { $toDouble: "$data.totalPrice" } } } }
                ])
            );
        }

        const results = await Promise.all(queries);
        const [totalStock, onHold, sold, inquiriesToday, specificStatus] = results;

        return {
            totalStock: { count: totalStock[0]?.count || 0, totalValue: totalStock[0]?.totalValue || 0 },
            onHold: { count: onHold[0]?.count || 0, totalValue: onHold[0]?.totalValue || 0 },
            sold: { count: sold[0]?.count || 0, totalValue: sold[0]?.totalValue || 0 },
            inquiriesToday: { count: inquiriesToday, totalValue: 0 },
            ...(queriedStatus ? {
                [queriedStatus.toLowerCase().replace(/[^a-z0-9]/g, '')]: {
                    count: specificStatus[0]?.count || 0,
                    totalValue: specificStatus[0]?.totalValue || 0
                }
            } : {})
        };
    }

    // ---------------- Monthly Sales Trend ----------------
    static async getMonthlySales(startDate?: Date, endDate?: Date) {
        const now = new Date();

        // Respect frontend dates, fallback to last 3 months
        const start = startDate || startOfMonth(subMonths(now, 2));
        const end = endDate || endOfMonth(now);

        // Aggregate sales
        const sales = await Sale.aggregate([
            {
                $addFields: {
                    soldAtDate: { $toDate: "$soldAt" },
                    totalAmountNum: { $toDouble: "$totalAmount" }
                }
            },
            {
                $match: {
                    soldAtDate: { $gte: start, $lte: end }
                }
            },
            {
                $group: {
                    _id: { year: { $year: "$soldAtDate" }, month: { $month: "$soldAtDate" } },
                    salesValue: { $sum: "$totalAmountNum" }
                }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } }
        ]);

        // Fill months in range
        const result: { month: string; salesValue: number }[] = [];
        let current = new Date(start.getFullYear(), start.getMonth(), 1);
        const last = new Date(end.getFullYear(), end.getMonth(), 1);

        while (current <= last) {
            const year = current.getFullYear();
            const monthNum = current.getMonth() + 1;

            const existing = sales.find(s => s._id.year === year && s._id.month === monthNum);

            result.push({
                month: format(current, "MMM yyyy"),
                salesValue: existing ? existing.salesValue : 0
            });

            current = addMonths(current, 1);
        }

        return result;
    }

    // ---------------- Stock Distribution ----------------
    static async getStockDistribution() {
        const distribution = await Diamond.aggregate([
            { $group: { _id: { $ifNull: ["$data.availabilityStatus", AvailabilityStatus.AVAILABLE] }, count: { $sum: 1 }, totalValue: { $sum: { $toDouble: "$data.totalPrice" } } } }
        ]);

        return distribution.map(item => ({
            availabilityStatus: item._id || "Unknown",
            count: item.count,
            totalValue: item.totalValue
        }));
    }

    // ---------------- Recent Inquiries ----------------
    static async getRecentInquiries(limit: number = 6) {
        const inquiries = await Inquiry.find()
            .sort({ createdAt: -1 })
            .limit(limit)
            .populate({ path: "clientId", populate: { path: "profileId", select: "fullName email contactNo country" } })
            .populate({ path: "items.diamondId", select: "data" })
            .lean();

        return inquiries.map((inquiry: any) => {
            const stoneSummary = inquiry.items.map((item: any) => {
                const d = item.diamondId?.data;
                if (!d) return "Unknown Stone";
                return `${d.shape} ${d.carat}ct ${d.colorType || ""} ${d.clarity}`;
            }).join(", ");

            const totalPrice = inquiry.items.reduce((sum: number, item: any) => sum + (item.diamondId?.data?.totalPrice || 0), 0);

            return {
                // id: inquiry._id,
                // inquiryId: inquiry.inquiryId,
                // clientName: inquiry.clientId?.profileId?.fullName || "Guest",
                // stoneDetails: stoneSummary,
                // price: totalPrice,
                // date: inquiry.createdAt
                ...inquiry,
                clientName: inquiry.clientId?.profileId?.fullName || "Guest",
                stoneDetails: stoneSummary,
                price: totalPrice,
                date: inquiry.createdAt
            };
        });
    }

    // ---------------- Dashboard Summary ----------------
    static async getDashboardSummary(dateRange?: { start?: string; end?: string; availabilityStatus?: string }) {
        logger.info("Fetching dashboard summary data");

        const now = new Date();
        const startDate = dateRange?.start ? new Date(dateRange.start) : startOfMonth(subMonths(now, 2));
        const endDate = dateRange?.end ? new Date(dateRange.end) : endOfMonth(now);

        const [stats, salesTrend, stockDistribution, recentInquiries] = await Promise.all([
            this.getStats(dateRange?.availabilityStatus),
            this.getMonthlySales(startDate, endDate),
            this.getStockDistribution(),
            this.getRecentInquiries()
        ]);

        return {
            stats,
            salesTrend,
            stockDistribution,
            recentInquiries
        };
    }
}
