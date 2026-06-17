import { Request, Response, NextFunction } from "express";
import { DashboardService } from "./dashboard.service";
import { sendSuccess } from "../../utils/apiResponse";
import { HTTP_STATUS } from "../../constants/index";
import { subMonths, startOfMonth, endOfMonth } from "date-fns";

export class DashboardController {
    /**
     * Get aggregated dashboard summary data
     */
    static async getDashboardSummary(req: Request, res: Response, next: NextFunction) {
        try {
            const { start, end, availabilityStatus } = req.query;

            // Default: last 3 months if start/end not provided
            const now = new Date();
            const defaultStart = subMonths(startOfMonth(now), 2); // 2 months back → last 3 months total
            const defaultEnd = endOfMonth(now);

            const startDate = start ? new Date(start as string) : defaultStart;
            const endDate = end ? new Date(end as string) : defaultEnd;

            // Fetch dashboard summary with correct date range
            const dashboardData = await DashboardService.getDashboardSummary({
                start: startDate.toISOString(),
                end: endDate.toISOString(),
                availabilityStatus: availabilityStatus as string
            });

            return sendSuccess(
                res,
                HTTP_STATUS.OK,
                "Dashboard summary retrieved successfully",
                dashboardData
            );
        } catch (error) {
            next(error);
        }
    }
}
