import { z } from "zod";

/**
 * Validation schema for creating a contact request
 */
export const createContactSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters").max(100, "Full name cannot exceed 100 characters"),
  email: z.string().email("Invalid email format"),
  phoneNo: z.string().min(7, "Phone number must be at least 7 digits").max(15, "Phone number cannot exceed 15 digits"),
  message: z.string().min(5, "Message must be at least 5 characters").max(1000, "Message cannot exceed 1000 characters"),
});

/**
 * Validation schema for querying contacts (Admin)
 */
export const getContactsQuerySchema = z.object({
  page: z.string().optional().transform(val => val ? parseInt(val) : 1),
  limit: z.string().optional().transform(val => val ? parseInt(val) : 10),
  isResolved: z.string().optional().transform(val => val === "true"),
  search: z.string().optional(),
  sortBy: z.string().optional().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
});

export type CreateContactInput = z.infer<typeof createContactSchema>;
export type GetContactsQuery = z.infer<typeof getContactsQuerySchema>;
