import { z } from "zod";

export const toggleWishlistSchema = z.object({
  diamondId: z.string().min(1, "Diamond ID is required"),
});

export type ToggleWishlistInput = z.infer<typeof toggleWishlistSchema>;

export const getWishlistQuerySchema = z.object({
  page: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 10)),
});