import { Request, Response, NextFunction } from "express";
import { OrderService } from "./order.service";
import { sendSuccess, sendPaginated } from "../../utils/apiResponse";
import { HTTP_STATUS } from "../../constants/index";

export class OrderController {
    static async createOrderFromInquiry(req: Request, res: Response, next: NextFunction) {
        try {
            console.log(req.body);
            const result = await OrderService.createOrderFromInquiry(req.body);
            return sendSuccess(res, HTTP_STATUS.CREATED, "Order placed successfully", result);
        } catch (error) {
            next(error);
        }
    }

     static async getOrders(req: Request, res: Response, next: NextFunction) {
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
      } = req.query;

      const result = await OrderService.getOrders(
        {
          search: search as string,
          customerName: customerName as string,
          startDate: startDate as string,
          endDate: endDate as string,
          minAmount: minAmount ? Number(minAmount) : undefined,
          maxAmount: maxAmount ? Number(maxAmount) : undefined,
          minDiamonds: minDiamonds ? Number(minDiamonds) : undefined,
          maxDiamonds: maxDiamonds ? Number(maxDiamonds) : undefined
        },
        {
          page: page ? Number(page) : 1,
          limit: limit ? Number(limit) : 10
        },
        {
          sortBy: sortBy as string,
          sortOrder: (sortOrder as "asc" | "desc") || "desc"
        }
      );

      return sendPaginated(
        res,
        HTTP_STATUS.OK,
        "Orders fetched successfully",
        {
            orders: result.orders,
            stats: result.stats
        },
        {
          page: Number(page) || 1,
          limit: Number(limit) || 10,
          total: result.total,
          totalPages: Math.ceil(result.total / (Number(limit) || 10))
        }
      );

    } catch (error) {
      next(error);
    }
  }


    static async getUserOrders(req: Request, res: Response, next: NextFunction) {
    try {

        const userId = (req as any).user.id;

        const result = await OrderService.getUserOrders(
            userId,
            req.query as any
        );

        return sendPaginated(
            res,
            HTTP_STATUS.OK,
            "User orders fetched successfully",
            result.orders,
            result.pagination
        );

    } catch (error) {
        next(error);
    }
    }


    static async getUserOrderById(req: Request, res: Response, next: NextFunction) {
        try {

            const userId = (req as any).user.id;

            const result = await OrderService.getUserOrderById(
                userId,
                req.params.orderId as string
            );

            return sendSuccess(
                res,
                HTTP_STATUS.OK,
                "Order details fetched successfully",
                result
            );

        } catch (error) {
            next(error);
        }
    }

    static async getOrderById(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await OrderService.getOrderById(req.params.orderId as string);
            return sendSuccess(res, HTTP_STATUS.OK, "Order details fetched successfully", result);
        } catch (error) {
            next(error);
        }
    }

    static async uploadInvoice(req: Request, res: Response, next: NextFunction) {
        try {
            const invoiceUrl = req.body.invoiceUrl || req.body.invoice;

            if (!invoiceUrl && !req.file) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: "Invoice file or direct invoice URL is required"
                });
            }

            const finalUrl = invoiceUrl || req.file!.path;

            const result = await OrderService.uploadInvoice(req.params.orderId as string, finalUrl);
            return sendSuccess(res, HTTP_STATUS.OK, "Invoice uploaded successfully", result);
        } catch (error) {
            next(error);
        }
    }

    static async updateInvoice(req: Request, res: Response, next: NextFunction) {
        try {
            const invoiceUrl = req.body.invoiceUrl || req.body.invoice;

            if (!invoiceUrl && !req.file) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: "New invoice file or direct invoice URL is required"
                });
            }

            const finalUrl = invoiceUrl || req.file!.path;

            const result = await OrderService.updateInvoice(req.params.orderId as string, finalUrl);
            return sendSuccess(res, HTTP_STATUS.OK, "Invoice updated successfully", result);
        } catch (error) {
            next(error);
        }
    }

    static async raiseIssue(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).user.id;
            const { orderId, message } = req.body;
            const result = await OrderService.raiseIssue(userId, orderId as string, message as string);
            return sendSuccess(res, HTTP_STATUS.OK, "Issue raised successfully", result);
        } catch (error) {
            next(error);
        }
    }

    static async resolveIssue(req: Request, res: Response, next: NextFunction) {
        try {
            const orderId = req.params.orderId as string;
            const result = await OrderService.resolveIssue(orderId);
            return sendSuccess(res, HTTP_STATUS.OK, "Issue resolved successfully", result);
        } catch (error) {
            next(error);
        }
    }

    static async cancelOrder(req: Request, res: Response, next: NextFunction) {
        try {
            const orderId = req.params.orderId as string;
            const result = await OrderService.cancelOrder(orderId);
            return sendSuccess(res, HTTP_STATUS.OK, "Order cancelled successfully", result);
        } catch (error) {
            next(error);
        }
    }
}


