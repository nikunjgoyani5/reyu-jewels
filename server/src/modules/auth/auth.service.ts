import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import User, { IUser } from "../../models/User.model";
import Profile, { IProfile } from "../../models/Profile.model";
import Role from "../../models/Role.model";
import OtpLog from "../../models/OtpLog.model";
import { RegisterInput, LoginInput, VerifyOtpInput, ForgotPasswordInput, ResetPasswordInput, ResendOtpInput } from "./auth.validation";
import { AppError } from "../../utils/appError";
import { sendOtpEmail, sendResetPasswordEmail } from "../../utils/mail";
import { ErrorCode, HTTP_STATUS } from "../../constants/index";
import config from "../../config/env";
import { nodeEnvEnums } from "../../constants/enums";
import logger from "../../utils/logger";

export interface JwtPayload {
    userId: string;
    role: string;
}

export class AuthService {
    static async register(input: RegisterInput) {
        logger.info(`User registration attempt: ${input.email}`);

        // 1. Check if username is already taken
        const existingUserByUsername = await User.findOne({ userName: input.userName });
        if (existingUserByUsername) {
            logger.warn(`Registration failed: Username already exists: ${input.userName}`);
            throw new AppError("Username already taken", HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
        }

        // 2. Check if profile with email or contactNo already exists
        const existingProfile = await Profile.findOne({
            $or: [{ email: input.email }, { contactNo: input.contactNo }]
        });

        if (existingProfile) {
            // Check if this profile has an associated user
            const associatedUser = await User.findOne({ profileId: existingProfile._id });

            if (!associatedUser) {
                // Orphan profile found (failed registration attempt earlier)
                // Delete it to allow a fresh start
                logger.info(`Cleaning up orphan profile for: ${input.email}`);
                await Profile.findByIdAndDelete(existingProfile._id);
            } else {
                const field = existingProfile.email === input.email ? "Email" : "Contact number";
                logger.warn(`Registration failed: ${field} already exists: ${field === "Email" ? input.email : input.contactNo}`);
                throw new AppError(`${field} already registered`, HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
            }
        }

        const clientRole = await Role.findOne({ name: "CLIENT" });
        if (!clientRole) {
            logger.error("Default role (CLIENT) not found in database");
            throw new AppError("Default role (CLIENT) not found", HTTP_STATUS.INTERNAL_SERVER_ERROR, ErrorCode.INTERNAL_SERVER_ERROR);
        }

        // --- Transaction logic ---
        const useTransaction = config.nodeEnv === nodeEnvEnums.PRODUCTION;
        const session = useTransaction ? await mongoose.startSession() : undefined;
        if (session) session.startTransaction();

        try {
            // Create Profile
            const [profile] = await Profile.create([{
                fullName: input.fullName,
                companyName: input.companyName,
                email: input.email,
                contactNo: input.contactNo,
                businessType: input.businessType,
                country: input.country
            }], { session });

            // Create User
            const [user] = await User.create([{
                userName: input.userName,
                password: input.password,
                role: clientRole._id,
                profileId: profile._id,
                isVerified: false,
            }], { session });

            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            const expiresAt = new Date(Date.now() + config.otp.expiryMinutes * 60000);

            let otpLog = await OtpLog.findOne({ user: user._id }).session(session || null);
            if (otpLog) {
                otpLog.otp = otp;
                otpLog.isUsed = false;
                otpLog.expiresAt = expiresAt;
                await otpLog.save({ session });
            } else {
                await OtpLog.create([{
                    user: user._id,
                    otp,
                    isUsed: false,
                    expiresAt
                }], { session });
            }

            if (session) await session.commitTransaction();

            await sendOtpEmail(profile.email, otp);
            logger.info(`User registered successfully, OTP sent to: ${profile.email}`);

            return { message: "Registration successful. Please verify your email with the OTP sent." };
        } catch (error) {
            if (session) await session.abortTransaction();
            logger.error(`Registration failed for ${input.email}:`, error);
            throw error;
        } finally {
            if (session) await session.endSession();
        }
    }

    static async resendOtp(input: ResendOtpInput) {
        logger.info(`Resending OTP to: ${input.email}`);
        const profile = await Profile.findOne({ email: input.email });
        if (!profile) {
            logger.warn(`Resend OTP failed: Profile not found: ${input.email}`);
            throw new AppError("User not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
        }

        const user = await User.findOne({ profileId: profile._id });
        if (!user) {
            logger.warn(`Resend OTP failed: User not found for profile: ${profile._id}`);
            throw new AppError("User not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
        }

        if (user.isVerified) {
            logger.warn(`Resend OTP failed: Account already verified: ${input.email}`);
            throw new AppError("Account is already verified", HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + config.otp.expiryMinutes * 60000);

        let otpLog = await OtpLog.findOne({ user: user._id });
        if (otpLog) {
            otpLog.otp = otp;
            otpLog.isUsed = false;
            otpLog.expiresAt = expiresAt;
            await otpLog.save();
        } else {
            await OtpLog.create({
                user: user._id,
                otp,
                isUsed: false,
                expiresAt
            });
        }

        await sendOtpEmail(profile.email, otp);
        logger.info(`OTP resent successfully to: ${profile.email}`);

        return { message: "OTP resent successfully. Please check your email." };
    }

    static async verifyOtp(input: VerifyOtpInput) {
        logger.info(`OTP verification attempt for: ${input.email}`);
        const profile = await Profile.findOne({ email: input.email });
        if (!profile) {
            logger.warn(`OTP verification failed: Profile not found: ${input.email}`);
            throw new AppError("User not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
        }

        const user = await User.findOne({ profileId: profile._id }).populate("role").populate("profileId");
        if (!user) {
            logger.warn(`OTP verification failed: User not found for profile: ${profile._id}`);
            throw new AppError("User not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
        }

        const otpLog = await OtpLog.findOne({ user: user._id }).select("+otp");
        if (!otpLog || otpLog.isUsed || otpLog.expiresAt < new Date()) {
            logger.warn(`OTP verification failed: Invalid or expired OTP for: ${input.email}`);
            throw new AppError("Invalid or expired OTP", HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
        }

        const isMatch = await otpLog.compareOtp(input.otp);
        if (!isMatch) {
            logger.warn(`OTP verification failed: Invalid OTP code for: ${input.email}`);
            throw new AppError("Invalid OTP", HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
        }

        user.isVerified = true;
        user.lastLogin = new Date();
        await user.save();

        await otpLog.markUsed();

        const token = this.generateToken(user);
        logger.info(`OTP verified successfully for: ${input.email}`);
        return { token, user: this.sanitizeUser(user) };
    }

    static async login(input: LoginInput) {
        logger.info(`Login attempt: ${input.email}`);
        const profile = await Profile.findOne({ email: input.email });
        if (!profile) {
            logger.warn(`Login failed: Profile not found for: ${input.email}`);
            throw new AppError("Invalid email or password", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
        }

        const user = await User.findOne({ profileId: profile._id }).select("+password").populate("role").populate("profileId");
        if (!user || !(await user.comparePassword(input.password))) {
            logger.warn(`Login failed: Invalid credentials for: ${input.email}`);
            throw new AppError("Invalid email or password", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
        }

        if (!user.isVerified) {
            logger.warn(`Login failed: Account not verified for: ${input.email}`);
            throw new AppError("Please verify your account first", HTTP_STATUS.FORBIDDEN, ErrorCode.NOT_VERIFIED);
        }

        if (!user.isActive) {
            logger.warn(`Login failed: Account deactivated for: ${input.email}`);
            throw new AppError("Account is deactivated", HTTP_STATUS.FORBIDDEN, ErrorCode.FORBIDDEN);
        }

        user.lastLogin = new Date();
        await user.save();

        const token = this.generateToken(user);
        logger.info(`User logged in successfully: ${input.email}`);
        return { token, user: this.sanitizeUser(user) };
    }

    static async forgotPassword(input: ForgotPasswordInput) {
        logger.info(`Forgot password request for: ${input.email}`);
        const profile = await Profile.findOne({ email: input.email });
        if (!profile) {
            logger.warn(`Forgot password failed: Profile not found for: ${input.email}`);
            throw new AppError("User with this email does not exist", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
        }

        const user = await User.findOne({ profileId: profile._id });
        if (!user) {
            logger.warn(`Forgot password failed: User not found for profile: ${profile._id}`);
            throw new AppError("User with this email does not exist", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
        }

        const resetToken = jwt.sign(
            { userId: user._id },
            config.jwt.secretKey,
            { expiresIn: config.resetToken.expiresIn as any }
        );

        const resetLink = `${config.clientUrl}/reset-password?${resetToken}`;
        await sendResetPasswordEmail(profile.email, resetLink);
        logger.info(`Password reset link sent to: ${profile.email}`);

        return { message: "Password reset link has been sent to your email." };
    }

    static async resetPassword(token: string, input: ResetPasswordInput) {
        logger.info("Password reset attempt with token");
        try {
            const decoded = jwt.verify(token, config.jwt.secretKey) as { userId: string };
            const user = await User.findById(decoded.userId);
            if (!user) {
                logger.warn(`Password reset failed: User not found for token userId: ${decoded.userId}`);
                throw new AppError("Invalid reset token", HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
            }

            user.password = input.password;
            await user.save();

            logger.info(`Password reset successful for user: ${user._id}`);
            return { message: "Password reset successful. You can now login with your new password." };
        } catch (error) {
            if (error instanceof AppError) throw error;
            logger.error("Password reset failed: Invalid or expired token", { error });
            throw new AppError("Invalid or expired reset token", HTTP_STATUS.BAD_REQUEST, ErrorCode.BAD_REQUEST);
        }
    }

    private static generateToken(user: IUser) {
        const payload: JwtPayload = {
            userId: (user._id as any).toString(),
            role: (user.role as any).name,
        };

        return jwt.sign(payload, config.jwt.secretKey, { expiresIn: config.jwt.expiresIn as any });
    }

    private static sanitizeUser(user: IUser) {
        const userObj = user.toObject();
        delete userObj.password;
        return userObj;
    }
}