import { z } from "zod";
import mongoose from "mongoose";

const objectIdSchema = z.string().refine(
  (val) => mongoose.Types.ObjectId.isValid(val),
  { message: "Invalid ObjectId" }
);

export const addToBasketSchema = z.object({
  diamondId: objectIdSchema,
  quantity: z.number().min(1).default(1)
});

export const removeFromBasketSchema = z.object({
  diamondId: objectIdSchema
});

export const updateQuantitySchema = z.object({
  diamondId: objectIdSchema,
  action: z.enum(["increase", "decrease"])
});