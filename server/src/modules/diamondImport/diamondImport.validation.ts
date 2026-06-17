import { z } from "zod";

/**
 * Validation rules for diamond import endpoints using Zod
 */

// Upload validation - handled by middleware, but we keep schema for documentation
export const uploadSchema = z.object({
  file: z.any(),
  growthType: z.string()
});

// Session ID validation
export const sessionIdSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required").regex(/^[0-9a-fA-F]{24}$/, "Invalid session ID format")
});

// Preview query validation
export const previewQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(1000).optional(),
  filterValid: z.coerce.boolean().optional()
});

// History query validation
export const historyQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  status: z.string().trim().optional()
});

// Confirm import validation
export const confirmImportSchema = sessionIdSchema;

