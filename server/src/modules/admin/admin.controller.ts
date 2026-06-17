import { Request, Response, NextFunction } from "express";
import { AdminService } from "./admin.service";
import { sendSuccess } from "../../utils/apiResponse";

export class AdminController {
  // ================= CREATE ADMIN =================
  static async createAdmin(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await AdminService.createAdmin(req.body);
      return sendSuccess(res, 200, "Admin created successfully", data);
    } catch (err) {
      next(err);
    }
  }

  // ================= GET ADMIN PROFILE =================
  static async getAdminProfile(req: any, res: Response, next: NextFunction) {
    try {
      const profile = await AdminService.getAdminProfile(req.user.id);
      return sendSuccess(res, 200, "Admin profile fetched successfully", profile);
    } catch (err) {
      next(err);
    }
  }

  // ================= UPDATE ADMIN PROFILE =================
  static async updateAdminProfile(req: any, res: Response, next: NextFunction) {
    try {
      const profile = await AdminService.updateAdminProfile(req.user.id, req.body);
      return sendSuccess(res, 200, "Admin profile updated successfully", profile);
    } catch (err) {
      next(err);
    }
  }
}