import { z } from "zod";

export const userDashboardValidation = {
  query: z.object({
    limit: z.coerce.number().min(1).max(10).default(4)
  })
};