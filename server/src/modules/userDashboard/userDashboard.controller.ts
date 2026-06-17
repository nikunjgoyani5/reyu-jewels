import { Request, Response, NextFunction } from "express";
import { UserDashboardService } from "./userDashboard.service";
import { sendSuccess } from "../../utils/apiResponse";

export class UserDashboardController {

  static async getDashboard(
    req: Request,
    res: Response,
    next: NextFunction
  ) {

    try {

      const userId = (req.user as any)._id.toString();
      const limit = Number(req.query.limit) || 4;

      const dashboard = await UserDashboardService.getDashboard(userId, limit);

      return sendSuccess(
        res,
        200,
        "Dashboard fetched successfully",
        dashboard
      );

    } catch (error) {
      next(error);
    }

  }

}