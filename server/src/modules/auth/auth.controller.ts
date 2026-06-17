import { Request, Response, NextFunction , CookieOptions} from "express";
import { AuthService } from "./auth.service";
import { sendSuccess } from "../../utils/apiResponse";
import config from "../../config/env";

export const createCookieOptions = (): CookieOptions => {
    const isProduction = config.nodeEnv === "production";

    return {
        expires: new Date(Date.now() + config.jwt.cookieExpiresIn * 24 * 60 * 60 * 1000),
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax", // TypeScript now understands this
        path: "/",
    };
};

export class AuthController {
    static async register(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await AuthService.register(req.body);
            return sendSuccess(res, 201, result.message);
        } catch (error) {
            next(error);
        }
    }

    static async verifyOtp(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await AuthService.verifyOtp(req.body);

            res.cookie("jwt", result.token, createCookieOptions());

            return sendSuccess(res, 200, "Account verified successfully", result);
        } catch (error) {
            next(error);
        }
    }

    static async login(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await AuthService.login(req.body);

        
            res.cookie("jwt", result.token, createCookieOptions());

            return sendSuccess(res, 200, "Login successful", result);
        } catch (error) {
            next(error);
        }
    }

    static async forgotPassword(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await AuthService.forgotPassword(req.body);
            return sendSuccess(res, 200, result.message);
        } catch (error) {
            next(error);
        }
    }

    static async resetPassword(req: Request, res: Response, next: NextFunction) {
        try {
            const { token } = req.query;
            const result = await AuthService.resetPassword(token as string, req.body);
            return sendSuccess(res, 200, result.message);
        } catch (error) {
            next(error);
        }
    }

    static async resendOtp(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await AuthService.resendOtp(req.body);
            return sendSuccess(res, 200, result.message);
        } catch (error) {
            next(error);
        }
    }

    static async getMe(req: Request, res: Response, next: NextFunction) {
        try {
            return sendSuccess(res, 200, "User profile retrieved successfully", req.user);
        } catch (error) {
            next(error);
        }
    }

    static async logout(req: Request, res: Response, next: NextFunction) {
        try {
            res.clearCookie("jwt", {
                httpOnly: true,
                secure: config.nodeEnv === "production",
                sameSite: config.nodeEnv === "production" ? "none" : "lax",
                path: "/",
            });

            return sendSuccess(res, 200, "Logged out successfully");
        } catch (error) {
            next(error);
        }
    }
}
