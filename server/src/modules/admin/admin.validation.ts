import { z } from "zod";

// ================= CREATE ADMIN =================
export const createAdminSchema = z.object({
  fullName: z
    .string()
    .max(100)
    .regex(/^[a-zA-Z\s-]+$/, "Full name can only contain letters, spaces, and hyphens"),
  companyName: z.string().max(150),
  officeAddress: z.string().max(250),
    contactNo: z
    .union([
      z.string().regex(/^\+?[0-9]{10,15}$/, "Invalid phone number for the selected country")
    ])
    .optional(),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      "Password must contain at least 8 characters, including uppercase, lowercase, number, and special character"
    ),
  country: z.string(),
  businessType: z.string(),
});

// ================= UPDATE ADMIN =================
export const updateAdminSchema = z
  .object({
    fullName: z
      .string()
      .max(100)
      .regex(/^[a-zA-Z\s-]+$/, "Full name can only contain letters, spaces, and hyphens")
      .optional(),
    companyName: z.string().max(150).optional(),
    officeAddress: z.string().max(250).optional(),
    email: z.string().email("Invalid email address").optional(),
    contactNo: z
    .union([
      z.string().regex(/^\+?[0-9]{10,15}$/, "Invalid phone number for the selected country")
    ])
  .optional()
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });