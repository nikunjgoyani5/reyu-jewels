import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/appError";
import { sendError } from "../utils/apiResponse";
import { ErrorCode, HTTP_STATUS } from "../constants/index";
import logger from "../utils/logger";

export const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {

  /* ================= AppError ================= */

  if (err instanceof AppError) {
    logger.warn(`AppError: ${err.message}`, {
      errorCode: err.errorCode,
      statusCode: err.statusCode,
      url: req.originalUrl,
      method: req.method
    });

    return sendError(res, err.statusCode, err.message, err.errorCode, err.details);
  }

  /* ================= Zod Validation ================= */

  if (err instanceof ZodError) {
    logger.warn("Validation Error (Zod)", {
      issues: err.issues,
      url: req.originalUrl,
      method: req.method
    });

    const details = err.issues.map((e: any) => ({
      path: e.path.join("."),
      message: e.message,
    }));

    return sendError(
      res,
      HTTP_STATUS.BAD_REQUEST,
      "Validation failed",
      ErrorCode.BAD_REQUEST,
      details
    );
  }

  /* ================= Mongoose Validation ================= */

  if (err?.name === "ValidationError") {

    logger.warn("Validation Error (Mongoose)", {
      errors: err.errors,
      url: req.originalUrl,
      method: req.method
    });

    const details = err?.errors
      ? Object.values(err.errors).map((e: any) => ({
          path: e.path,
          message: e.message,
        }))
      : [];

    return sendError(
      res,
      HTTP_STATUS.BAD_REQUEST,
      "Validation failed",
      ErrorCode.BAD_REQUEST,
      details
    );
  }

  /* ================= Duplicate Key ================= */

  if (err?.code === 11000) {

    logger.warn("Duplicate Key Error", {
      keyValue: err.keyValue,
      url: req.originalUrl,
      method: req.method
    });

    // Get the field path and beautify it
    const keyValue = err.keyValue ?? {};
    const fieldPath = Object.keys(keyValue)[0] ?? "Field";
    const fieldName = fieldPath.includes('.')
      ? fieldPath.split('.').pop()!
      : fieldPath;

    // Convert camelCase to Title Case (e.g., certificateNumber -> Certificate Number)
    const beautifiedField = fieldName
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();

    return sendError(
      res,
      HTTP_STATUS.BAD_REQUEST,
      `${beautifiedField} already exists`,
      ErrorCode.BAD_REQUEST
    );
  }

  /* ================= Multer ================= */

  if (err?.name === "MulterError") {

    logger.warn(`Multer Error: ${err.message}`, {
      code: err.code,
      field: err.field,
      url: req.originalUrl,
      method: req.method
    });

    let message = err.message;

    if (err.code === "LIMIT_UNEXPECTED_FILE") {

      if (err.field === "images") {
        message = "Maximum 5 images are allowed";
      } 
      else if (err.field === "video") {
        message = "Maximum 1 video is allowed";
      } 
      else if (err.field === "certificateUrl") {
        message = "Maximum 1 certificate is allowed";
      } 
      else {
        message = `Unexpected field: ${err.field}`;
      }

    } 
    else if (err.code === "LIMIT_FILE_SIZE") {
      message = "File size too large. Maximum limit is 10MB";
    }

    return sendError(
      res,
      HTTP_STATUS.BAD_REQUEST,
      message,
      ErrorCode.BAD_REQUEST
    );
  }

  /* ================= Unknown Error ================= */

  logger.error("Unhandled Error:", {
    message: err?.message,
    stack: err?.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip
  });

  return sendError(
    res,
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
    err?.message || "Internal server error",
    ErrorCode.INTERNAL_SERVER_ERROR
  );
};