import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";

export type ValidationSource = "body" | "query" | "params";

export const validate = (schema: ZodSchema, source: ValidationSource = "body") => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const dataToValidate = req[source];
            const validatedData = await schema.parseAsync(dataToValidate);

            // Assign validated and transformed data back to the request
            if (source === "body") {
                req.body = validatedData;
            } else if (source === "query") {
                // In Express 5, req.query is a getter/setter or read-only on some platforms
                // We shouldn't reassign it, but we can update its properties
                Object.keys(req.query).forEach(key => delete (req.query as any)[key]);
                Object.assign(req.query, validatedData);
            } else if (source === "params") {
                Object.keys(req.params).forEach(key => delete (req.params as any)[key]);
                Object.assign(req.params, validatedData);
            }

            next();
        } catch (error) {
            if (error instanceof ZodError) {
                return next(error);
            }
            next(error);
        }
    };
};
