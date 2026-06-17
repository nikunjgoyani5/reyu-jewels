/**
 * Environment Configuration
 *
 * This is the ONLY file that should access process.env directly.
 * All environment variables are validated using Zod.
 *
 */

import { z } from "zod";
import dotenv from "dotenv";
import { nodeEnvEnums } from "../constants/enums";

// Determine node environment
const nodeEnv = process.env.NODE_ENV || nodeEnvEnums.DEVELOPMENT;

// Load environment variables based on environment
let dotenvResult;
if (nodeEnv === nodeEnvEnums.DEVELOPMENT) {
    dotenvResult = dotenv.config({ path: ".env.dev" });
    if (dotenvResult.error && (dotenvResult.error as any).code === "ENOENT") {
        dotenvResult = dotenv.config({ path: ".env" });
    }
} else {
    dotenvResult = dotenv.config({ path: ".env" });
}

// Log which env file was loaded (only in development)
if (nodeEnv === nodeEnvEnums.DEVELOPMENT) {
    console.log(
        `Environment: ${nodeEnv}, Loaded from: ${dotenvResult.error ? ".env (fallback)" : ".env.dev"
        }`
    );
}

// Zod schema for environment variables validation
const envVarsSchema = z.object({
    NODE_ENV: z.string().default(nodeEnvEnums.DEVELOPMENT),
    PORT: z.string().default("3000").transform((val) => parseInt(val, 10)),

    MONGO_URI: z.string({
        message: "MONGO_URI is required",
    }).trim(),

    JWT_SECRET: z.string().default("your-secret-key-change-in-production"),
    JWT_EXPIRES_IN: z.string().default("1d"),
    JWT_COOKIE_EXPIRES_IN: z.string().default("90"),

    CLIENT_URL: z.string().default("http://localhost:3000").transform((val) => val.replace(/\/+$/, "")),

    BREVO_API_KEY: z.string().optional().default(""),
    BREVO_SENDER_EMAIL: z.string().email().default("no-reply@reyujewels.com"),
    BREVO_ADMIN_EMAIL: z.string().email().default("admin@reyujewels.com"),

    LOG_LEVEL: z.enum(["error", "warn", "info", "debug"])
        .default("info"),

    OTP_EXPIRY_MINUTES: z.string().default("10").transform((val) => parseInt(val, 10)),
    RESET_TOKEN_EXPIRES_IN: z.string().default("1h"),

    CLOUDINARY_CLOUD_NAME: z.string({ message: "CLOUDINARY_CLOUD_NAME is required" }),
    CLOUDINARY_API_KEY: z.string({ message: "CLOUDINARY_API_KEY is required" }),
    CLOUDINARY_API_SECRET: z.string({ message: "CLOUDINARY_API_SECRET is required" }),
});

// Validate environment variables
const result = envVarsSchema.safeParse(process.env);

if (!result.success) {
    const errorMessage = result.error.issues
        .map((err) => `${err.path.join(".")}: ${err.message}`)
        .join(", ");
    throw new Error(`Environment variable validation error: ${errorMessage}`);
}

const envVars = result.data;
console.log(`Processed Client URL: "${envVars.CLIENT_URL}"`);

export default {
    port: envVars.PORT,
    nodeEnv: nodeEnv,
    mongodb: {
        url: envVars.MONGO_URI,
    },
    jwt: {
        secretKey: envVars.JWT_SECRET,
        expiresIn: envVars.JWT_EXPIRES_IN,
        cookieExpiresIn: parseInt(envVars.JWT_COOKIE_EXPIRES_IN, 10),
    },
    brevo: {
        apiKey: envVars.BREVO_API_KEY,
        senderEmail: envVars.BREVO_SENDER_EMAIL,
        adminEmail: envVars.BREVO_ADMIN_EMAIL,
    },
    clientUrl: envVars.CLIENT_URL,
    logging: {
        level: envVars.LOG_LEVEL,
    },
    otp: {
        expiryMinutes: envVars.OTP_EXPIRY_MINUTES,
    },
    resetToken: {
        expiresIn: envVars.RESET_TOKEN_EXPIRES_IN,
    },
    cloudinary: {
        cloudName: envVars.CLOUDINARY_CLOUD_NAME,
        apiKey: envVars.CLOUDINARY_API_KEY,
        apiSecret: envVars.CLOUDINARY_API_SECRET,
    },
};