import { z } from "zod";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { countries, type Country } from "../utils/constants/countries";

const noWhitespaceOnly = (value: string) =>
    (value && value.trim().length > 0) || "cannot be empty";

export const registerSchema = z.object({
    fullName: z.string().min(1, "Full name is required").max(100, "Full name cannot exceed 100 characters"),
    companyName: z.string().max(150).optional(),
    userName: z.string().min(3, "Username must be at least 3 characters").max(30, "Username cannot exceed 30 characters").regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores").optional(),
    email: z.string().email("Invalid email format"),
    password: z.string().min(8, "Password must be at least 8 characters")
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
            "Password must contain at least one uppercase letter, one lowercase letter, one number and one special character"),
    contactNo: z.string().min(1, "Contact number is required"),
    businessType: z.string().min(1, "Business type is required"),
    country: z.string().min(1, "Country is required"),
}).refine((data) => {
    const country = countries.find((c: Country) => c.name.toLowerCase() === data.country.toLowerCase());
    if (!country) return false;

    const phone = parsePhoneNumberFromString(data.contactNo, country.iso as any);
    return phone && phone.isValid() && phone.country === country.iso;
}, {
    message: "Invalid phone number for the selected country",
    path: ["contactNo"],
});

export type RegisterFormData = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
    identifier: z.string().email("Invalid email format"),
    password: z.string().min(1, "Password is required"),
    rememberMe: z.boolean().optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
    email: z.string().email("Invalid email format"),
});

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
    .object({
        newPassword: z.string().min(8, "Password must be at least 8 characters")
            .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                "Password must contain at least one uppercase letter, one lowercase letter, one number and one special character")
            .refine((val) => noWhitespaceOnly(val) === true, { message: "Password cannot be empty or contain only spaces" }),
        confirmPassword: z.string().min(1, "Please confirm your password"),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export const verifyOtpSchema = z.object({
    otp: z
        .array(z.string().length(1, { message: "Required" }))
        .length(6, { message: "OTP must be exactly 6 digits" })
        .refine((arr) => arr.every((char) => !isNaN(Number(char))), { message: "OTP must contain only numbers" }),
});

export type VerifyOtpFormData = z.infer<typeof verifyOtpSchema>;

export const resendOtpSchema = z.object({
    email: z.string().email("Invalid email format"),
});

export type ResendOtpFormData = z.infer<typeof resendOtpSchema>;
