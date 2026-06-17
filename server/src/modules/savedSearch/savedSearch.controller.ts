// controllers/savedSearch.controller.ts
import { Request, Response, NextFunction } from "express";
import { SavedSearchService } from "./savedSearch.service";
import { createSavedSearchSchema, updateSavedSearchSchema } from "./savedSearch.validation";
import { sendSuccess, sendPaginated } from "../../utils/apiResponse";
import mongoose from "mongoose";

const service = new SavedSearchService();

export class SavedSearchController {
  /**
   * Create a saved search
   */
  public async create(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = createSavedSearchSchema.parse(req.body);
      const savedSearch = await service.create(req.user._id, validated);
      sendSuccess(res, 201, "Saved search created successfully", savedSearch);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update a saved search
   */
  public async update(req: Request, res: Response, next: NextFunction) {
    try {
      const savedSearchId = req.params.savedSearchId as string;
      if (!savedSearchId) throw new Error("SavedSearch ID is required");

      // Only validate if body is provided
      const validated = req.body && Object.keys(req.body).length > 0 
        ? updateSavedSearchSchema.parse(req.body) 
        : {};

      const savedSearch = await service.update(req.user._id, savedSearchId, validated);
      sendSuccess(res, 200, "Saved search updated successfully", savedSearch);
    } catch (error) {
      next(error);
    }
  }

  /**
   * List saved searches with pagination
   */
  public async list(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Math.max(Number(req.query.page) || 1, 1);
      const limit = Math.min(Number(req.query.limit) || 10, 100);
      const search = req.query.search as string | undefined;

      const result = await service.list(req.user._id, page, limit, search);

      // calculate totalPages
      const totalPages = Math.ceil(result.total / limit);

      sendPaginated(
        res,
        200,
        "Saved searches fetched successfully",
        result.savedSearches,
        {
          page,
          limit,
          total: result.total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        }
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get a single saved search by ID
   */
  public async get(req: Request, res: Response, next: NextFunction) {
    try {
      const savedSearchId = req.params.savedSearchId as string;
      if (!savedSearchId) throw new Error("SavedSearch ID is required");

      const savedSearch = await service.getById(req.user._id, savedSearchId);
      sendSuccess(res, 200, "Saved search fetched successfully", savedSearch);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete a saved search
   */
  public async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user._id; // assuming user is attached by auth middleware
      const savedSearchId = req.params.savedSearchId as string;

      if (!savedSearchId || !mongoose.Types.ObjectId.isValid(savedSearchId)) {
        throw new Error("Invalid or missing SavedSearch ID");
      }

      const result = await service.delete(new mongoose.Types.ObjectId(userId), savedSearchId);
      sendSuccess(res, 200, "Saved search deleted successfully", result);
    } catch (error) {
      next(error);
    }
  }
}