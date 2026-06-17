import { Schema, model, Document, Types } from "mongoose";

export interface IWish extends Document {
  userId: Types.ObjectId;
  diamonds: {
    diamondId: Types.ObjectId;
    addedAt: Date;
  }[];
}

const wishSchema = new Schema<IWish>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // One document per user
    },
    diamonds: [
      {
        diamondId: {
          type: Schema.Types.ObjectId,
          ref: "Diamond",
          required: true,
        },
        addedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

// Unique index to prevent duplicate diamonds in same user's wishlist
wishSchema.index({ userId: 1, "diamonds.diamondId": 1 }, { unique: true });

export default model<IWish>("Wish", wishSchema);