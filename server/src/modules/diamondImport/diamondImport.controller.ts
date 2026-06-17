import { Request, Response, NextFunction } from "express";
import { DiamondImportService } from "./diamondImport.service";
import { sendSuccess, sendPaginated } from "../../utils/apiResponse";

export class DiamondImportController {

  static async uploadDiamondFile(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      console.log("Received file upload request with body:", req.body);
      const file = req.file as Express.Multer.File;


      if (!file) {
        throw new Error("No file uploaded");
      }
      const growthType = req.body.growthType;

      if (!growthType) {
        throw new Error("growthType is required");
      }

      const result = await DiamondImportService.uploadDiamondFile(
        file.buffer,
        file.originalname,
        (file as any).cloudinaryUrl || file.originalname,
        file.size,
        growthType
      );

      sendSuccess(
        res,
        200,
        "File uploaded successfully. Preview ready.",
        result
      );
    } catch (error) {
      next(error);
    }
  }

  static async getPreview(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const sessionId: string = req.params.sessionId as string;

      const page: number = parseInt(req.query.page as string) || 1;
      const limit: number = parseInt(req.query.limit as string) || 200;

      const filterValid: boolean | undefined =
        req.query.filterValid !== undefined
          ? req.query.filterValid === "true"
          : undefined;

      const result = await DiamondImportService.getPreview(
        sessionId,
        page,
        limit,
        filterValid
      );

      sendPaginated(
        res,
        200,
        "Preview fetched successfully",
        result.data,
        {
          total: result.pagination.total,
          page,
          limit,
          totalPages: Math.ceil(result.pagination.total / limit),
          hasNext: page < Math.ceil(result.pagination.total / limit),
          hasPrev: page > 1
        }
      );
    } catch (error) {
      next(error);
    }
  }

  static async confirmImport(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const sessionId: string = req.params.sessionId as string;

      const result = await DiamondImportService.confirmImport(sessionId);

      sendSuccess(
        res,
        200,
        "Import completed successfully",
        result
      );
    } catch (error) {
      next(error);
    }
  }

  static async getSessionDetails(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const sessionId: string = req.params.sessionId as string;

      const result = await DiamondImportService.getSessionDetails(sessionId);

      sendSuccess(
        res,
        200,
        "Session details fetched",
        result
      );
    } catch (error) {
      next(error);
    }
  }

  static async cancelImport(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const sessionId: string = req.params.sessionId as string;

      const result = await DiamondImportService.cancelImport(sessionId);

      sendSuccess(
        res,
        200,
        "Import cancelled successfully",
        result
      );
    } catch (error) {
      next(error);
    }
  }

  static async getImportHistory(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const page: number = parseInt(req.query.page as string) || 1;
      const limit: number = parseInt(req.query.limit as string) || 20;

      const status: string | undefined = req.query.status as string | undefined;

      const result = await DiamondImportService.getImportHistory(
        page,
        limit,
        status
      );

      sendPaginated(
        res,
        200,
        "Import history fetched successfully",
        result.data,
        {
          total: result.pagination.total,
          page,
          limit,
          totalPages: Math.ceil(result.pagination.total / limit),
          hasNext: page < Math.ceil(result.pagination.total / limit),
          hasPrev: page > 1
        }
      );
    } catch (error) {
      next(error);
    }
  }

}