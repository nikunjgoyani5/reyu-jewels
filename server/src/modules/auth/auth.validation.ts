import { z } from "zod";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { countries, Country } from "../../constants/countries";

export const registerSchema = z.object({
    fullName: z.string().min(1, "Full name is required").max(100),
    companyName: z.string().max(150).optional(),
    userName: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/).optional(),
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

export const loginSchema = z.object({
    email: z.string().email("Invalid email format"),
    password: z.string().min(1, "Password is required"),
});

export const verifyOtpSchema = z.object({
    email: z.string().email("Invalid email format"),
    otp: z.string().length(6, "OTP must be 6 digits"),
});

export const forgotPasswordSchema = z.object({
    email: z.string().email("Invalid email format"),
});

export const resetPasswordSchema = z.object({
    password: z.string().min(8, "Password must be at least 8 characters")
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
            "Password must contain at least one uppercase letter, one lowercase letter, one number and one special character"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});

export const resendOtpSchema = z.object({
    email: z.string().email("Invalid email format"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ResendOtpInput = z.infer<typeof resendOtpSchema>;
