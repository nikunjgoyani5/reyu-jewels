import { Request, Response } from "express";
import { InquiryService } from "./inquiry.service";
import { HTTP_STATUS } from "../../constants/index";
import { sendSuccess, sendPaginated } from "../../utils/apiResponse";
import logger from "../../utils/logger";

export class InquiryController {
    static async createInquiry(req: any, res: Response) {
        try {
            const { items, useBasket, message } = req.body;
            const clientId = req.user.id;

            let inquiry;
            if (useBasket) {
                inquiry = await InquiryService.createInquiryFromBasket(clientId, message);
            } else {
                inquiry = await InquiryService.createDirectInquiry(clientId, items!, message);
            }

            return sendSuccess(res, HTTP_STATUS.CREATED, "Inquiry submitted successfully", inquiry);
        } catch (error) {
            logger.error("Error creating inquiry:", error);
            throw error;
        }
    }

    static async getInquiries(req: Request, res: Response) {
        try {
            const {
                page,
                limit,
                startDate,
                endDate,
                customerName,
                search,
                sortBy,
                sortOrder,
                minAmount,
                maxAmount,
                minDiamonds,
                maxDiamonds
            } = req.query as any;

            const { inquiries, total } = await InquiryService.getAllInquiries(
                {
                    startDate,
                    endDate,
                    customerName,
                    search,
                    minAmount,
                    maxAmount,
                    minDiamonds,
                    maxDiamonds
                },
                { page, limit },
                { sortBy, sortOrder: sortOrder as "asc" | "desc" }
            );

            return sendPaginated(res, HTTP_STATUS.OK, "Inquiries fetched successfully", inquiries, {
                total,
                page: Number(page) || 1,
                limit: Number(limit) || 10,
                totalPages: Math.ceil(total / (Number(limit) || 10))
            });
        } catch (error) {
            logger.error("Error fetching inquiries:", error);
            throw error;
        }
    }

    static async getRecentInquiries(req: any, res: Response) {
        try {
            const clientId = req.user.id;
            const inquiries = await InquiryService.getUserRecentInquiries(clientId);

            return sendSuccess(res, HTTP_STATUS.OK, "Recent inquiries fetched successfully", inquiries);
        } catch (error) {
            logger.error("Error fetching recent inquiries:", error);
            throw error;
        }
    }

    static async getUserInquiryDetails(req: any, res: Response) {
        try {
            const id = req.params.inquiryId as string;
            const clientId = req.user.id;
            const inquiry = await InquiryService.getInquiryById(id, clientId);

            return sendSuccess(res, HTTP_STATUS.OK, "Inquiry details fetched successfully", inquiry);
        } catch (error) {
            logger.error(`Error fetching user inquiry details for ID ${req.params.inquiryId}:`, error);
            throw error;
        }
    }

    static async getInquiryDetails(req: Request, res: Response) {
        try {
            const id = req.params.inquiryId as string;
            const inquiry = await InquiryService.getInquiryById(id);

            return sendSuccess(res, HTTP_STATUS.OK, "Inquiry details fetched successfully", inquiry);
        } catch (error) {
            logger.error(`Error fetching inquiry details for ID ${req.params.inquiryId}:`, error);
            throw error;
        }
    }
    static async updateInquiryDiamondStatus(req: any, res: Response) {
        try {
            const { inquiryId, diamondId } = req.params;
            const { status, updateInventory } = req.body;
            const adminId = req.user.id;

            const updatedItem = await InquiryService.updateInquiryItemStatus(
                inquiryId,
                diamondId,
                status,
                adminId,
                updateInventory
            );

            return sendSuccess(res, HTTP_STATUS.OK, "Diamond status updated successfully", updatedItem);
        } catch (error) {
            logger.error(`Error updating inquiry diamond status:`, error);
            throw error;
        }
    }
}
