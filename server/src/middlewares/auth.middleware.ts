import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.model";
import { AppError } from "../utils/appError";
import { HTTP_STATUS, ErrorCode } from "../constants/index";
import config from "../config/env";
import { JwtPayload } from "../modules/auth/auth.service";

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
    try {
        let token: string | undefined = req.cookies.jwt;

        if (!token && req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
            token = req.headers.authorization.split(" ")[1];
        }

        if (!token) {
            throw new AppError("You are not logged in. Please log in to get access.", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
        }

        const decoded = jwt.verify(token, config.jwt.secretKey) as JwtPayload;

        const currentUser = await User.findById(decoded.userId).populate("role").populate("profileId");
        if (!currentUser) {
            throw new AppError("The user belonging to this token no longer exists.", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
        }

        if (!currentUser.isActive) {
            throw new AppError("This user account is deactivated.", HTTP_STATUS.FORBIDDEN, ErrorCode.FORBIDDEN);
        }

        if (!currentUser.isVerified) {
            throw new AppError("Please verify your account first.", HTTP_STATUS.FORBIDDEN, ErrorCode.NOT_VERIFIED);
        }

        // Grant access to protected route
        req.user = currentUser;
        next();
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            return next(new AppError("Invalid token. Please log in again.", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED));
        }
        if (error instanceof jwt.TokenExpiredError) {
            return next(new AppError("Your token has expired. Please log in again.", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED));
        }
        next(error);
    }
};
