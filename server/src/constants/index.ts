/* =========================
   Global Constants for Reyu Jewels
========================= */

/* ================= ENUMS ================= */
export enum ErrorCode {
  VALIDATION_ERROR = "VALIDATION_ERROR",
  BAD_REQUEST = "BAD_REQUEST",
  NOT_FOUND = "NOT_FOUND",
  NOT_VERIFIED = "NOT_VERIFIED",  
  UNAUTHORIZED = "UNAUTHORIZED",
  FORBIDDEN = "FORBIDDEN",
  DIAMOND_NOT_FOUND = "DIAMOND_NOT_FOUND",
  DIAMOND_ALREADY_SOLD = "DIAMOND_ALREADY_SOLD",
  INQUIRY_NOT_FOUND = "INQUIRY_NOT_FOUND",
  INVALID_STATUS_TRANSITION = "INVALID_STATUS_TRANSITION",
  IMPORT_PREVIEW_NOT_ALLOWED = "IMPORT_PREVIEW_NOT_ALLOWED",
  INTERNAL_SERVER_ERROR = "INTERNAL_SERVER_ERROR"
}

/* ================= HTTP STATUS CODES ================= */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
};

/* ================= USER ROLES ================= */
export const USER_ROLES = {
  USER: "user",
  ADMIN: "admin",
};

/* ================= ERROR MESSAGES ================= */
export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  [ErrorCode.VALIDATION_ERROR]: "Validation error",
  [ErrorCode.BAD_REQUEST]: "Bad request",
  [ErrorCode.NOT_FOUND]: "Resource not found",
  [ErrorCode.NOT_VERIFIED]: "Account not verified",
  [ErrorCode.UNAUTHORIZED]: "Not authorized to access this route",
  [ErrorCode.FORBIDDEN]: "Forbidden",
  [ErrorCode.DIAMOND_NOT_FOUND]: "Diamond not found",
  [ErrorCode.DIAMOND_ALREADY_SOLD]: "Diamond already sold",
  [ErrorCode.INQUIRY_NOT_FOUND]: "Inquiry not found",
  [ErrorCode.INVALID_STATUS_TRANSITION]: "Invalid status transition",
  [ErrorCode.IMPORT_PREVIEW_NOT_ALLOWED]: "Import preview not allowed",
  [ErrorCode.INTERNAL_SERVER_ERROR]: "Internal server error",
};

/* ================= SUCCESS MESSAGES ================= */
export const SUCCESS_MESSAGES = {
  CREATED: "Created successfully",
  UPDATED: "Updated successfully",
  DELETED: "Deleted successfully",
  FETCHED: "Fetched successfully",
};