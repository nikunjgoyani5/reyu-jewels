import { z } from "zod";

export const dashboardDateSchema = z
    .object({
        start: z.string().datetime({ offset: true }).optional().or(z.string().date().optional()),
        end: z.string().datetime({ offset: true }).optional().or(z.string().date().optional()),
        availabilityStatus: z.string().optional(),
    })
    .refine(
        (data) => {
            if (data.start && data.end) {
                return new Date(data.start) <= new Date(data.end);
            }
            return true;
        },
        {
            message: "Start date must be before or equal to end date",
            path: ["start"],
        }
    );
