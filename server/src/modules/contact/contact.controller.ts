import { Request, Response } from "express";
import { ContactService } from "./contact.service";
import { HTTP_STATUS } from "../../constants/index";
import { sendSuccess, sendPaginated } from "../../utils/apiResponse";
import logger from "../../utils/logger";

export class ContactController {
  /**
   * Submit a contact request
   */
  static async createContact(req: Request, res: Response) {
    try {
      const contact = await ContactService.createContact(req.body);
      return sendSuccess(res, HTTP_STATUS.CREATED, "Contact request submitted successfully", contact);
    } catch (error) {
      logger.error("Error creating contact request:", error);
      throw error;
    }
  }

  /**
   * Get all contact requests (Admin)
   */
  static async getContacts(req: Request, res: Response) {
    try {
      const { page, limit, isResolved, search, sortBy, sortOrder } = req.query as any;

      const { contacts, total } = await ContactService.getAllContacts(
        { isResolved: isResolved === undefined ? undefined : isResolved === "true", search },
        { page: Number(page) || 1, limit: Number(limit) || 10 },
        { sortBy, sortOrder: sortOrder as "asc" | "desc" }
      );

      return sendPaginated(res, HTTP_STATUS.OK, "Contact requests fetched successfully", contacts, {
        total,
        page: Number(page) || 1,
        limit: Number(limit) || 10,
        totalPages: Math.ceil(total / (Number(limit) || 10)),
      });
    } catch (error) {
      logger.error("Error fetching contact requests:", error);
      throw error;
    }
  }

  /**
   * Get contact details (Admin)
   */
  static async getContactDetails(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const contact = await ContactService.getContactById(id);
      return sendSuccess(res, HTTP_STATUS.OK, "Contact details fetched successfully", contact);
    } catch (error) {
      logger.error(`Error fetching contact details for ID ${req.params.id}:`, error);
      throw error;
    }
  }

  /**
   * Update resolve status (Admin)
   */
  static async updateResolveStatus(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const { isResolved } = req.body;
      const contact = await ContactService.updateResolveStatus(id, isResolved);
      return sendSuccess(res, HTTP_STATUS.OK, "Contact resolution status updated successfully", contact);
    } catch (error) {
      logger.error(`Error updating contact resolution status for ID ${req.params.id}:`, error);
      throw error;
    }
  }
}
