import { Response } from "express";

/* ================= SUCCESS ================= */
export const sendSuccess = <T>(
  res: Response,
  statusCode: number,
  message: string,
  data?: T,
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  }
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    ...(data !== undefined && { data }),
    ...(meta && { meta }),
  });
};

export const sendPaginated = <T>(
  res: Response,
  statusCode: number,
  message: string,
  data: T, // ✅ FIXED (no [])
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext?: boolean;
    hasPrev?: boolean;
  }
) => {
  const { page, totalPages } = pagination;

  const hasNext = page < totalPages;
  const hasPrev = page > 1;
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total: pagination.total,
      pages: pagination.totalPages,
      hasNext,
      hasPrev,
    },
  });
};

/* ================= ERROR ================= */
export const sendError = (
  res: Response,
  statusCode: number,
  message: string,
  errorCode: string,
  details?: any
) => {
  return res.status(statusCode).json({
    success: false,
    message,
    error: errorCode,
    ...(details && { details }),
  });
};