import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/appError";
import { HTTP_STATUS, ErrorCode } from "../constants/index";
import { IRole } from "../models/Role.model";

export const isAdmin = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = req.user;
        if (!user) {
            throw new AppError("Authentication required", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
        }

        const role = user.role as unknown as IRole;
        if (role.name !== "ADMIN") {
            throw new AppError("Access denied. Admin privileges required.", HTTP_STATUS.FORBIDDEN, ErrorCode.FORBIDDEN);
        }

        next();
    } catch (error) {
        next(error);
    }
};

export const isOwner = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = req.user;
        if (!user) {
            throw new AppError("Authentication required", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
        }

        // Assuming the resource ID being accessed is in req.params.id
        // and that we are checking if the logged-in user's ID matches it.
        // This is a common pattern for "own profile" access.
        const resourceId = req.params.userId || req.params.id;

        if (user._id.toString() !== resourceId) {
            throw new AppError("Access denied. You can only access your own resources.", HTTP_STATUS.FORBIDDEN, ErrorCode.FORBIDDEN);
        }

        next();
    } catch (error) {
        next(error);
    }
};

export const accessUserAdmin = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = req.user;
        if (!user) {
            throw new AppError("Authentication required", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
        }

        const role = user.role as unknown as IRole;
        const resourceId = req.params.userId || req.params.id;

        // Allow if user is ADMIN OR if user is the OWNER of the resource
        if (role.name === "ADMIN" || user._id.toString() === resourceId) {
            return next();
        }

        throw new AppError("Access denied. Admin or owner privileges required.", HTTP_STATUS.FORBIDDEN, ErrorCode.FORBIDDEN);
    } catch (error) {
        next(error);
    }
};
