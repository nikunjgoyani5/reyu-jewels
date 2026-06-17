import { Schema, model, Document, Types } from "mongoose";
import { SaleStatus } from "./constant";

export interface ISale extends Document {
  orderId: string;
  items: Array<{
    diamond: Types.ObjectId;
    quantity: number;
    pricePerCarat: number;
    finalPrice: number;
  }>;

  // Order lifecycle status
  status: SaleStatus;

  // Customer issue / dispute
  issue?: {
    message: string;
    raisedAt: Date;
    resolvedAt?: Date;
    isResolved: boolean;
  };

  totalAmount: number;
  client: Types.ObjectId;
  inquiry: Types.ObjectId;
  invoiceFile?: string;
  soldAt: Date;
}

const saleSchema = new Schema<ISale>(
  {
    orderId: {
      type: String,
      unique: true,
      index: true,
    },

    items: [
      {
        diamond: {
          type: Schema.Types.ObjectId,
          ref: "Diamond",
          required: true,
          index: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        pricePerCarat: {
          type: Number,
          min: 0,
        },
        finalPrice: {
          type: Number,
          min: 0,
        },
      },
    ],

    // Status of the order
    status: {
      type: String,
      enum: Object.values(SaleStatus),
      default: SaleStatus.CONFIRMED,
      index: true,
    },

    // Issue / dispute
    issue: {
      message: { type: String },
      raisedAt: { type: Date },
      resolvedAt: { type: Date },
      isResolved: { type: Boolean, default: false },
    },

    totalAmount: {
      type: Number,
      min: 0,
    },

    client: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    inquiry: {
      type: Schema.Types.ObjectId,
      ref: "Inquiry",
      required: true,
      index: true,
    },

    invoiceFile: String,

    soldAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

// Useful compound indexes
saleSchema.index({ client: 1, soldAt: -1 });
saleSchema.index({ "items.diamond": 1, soldAt: -1 });

// Generate orderId automatically
saleSchema.pre("save", async function () {
  const doc = this as ISale;
  if (doc.orderId) return;

  const lastSix = doc._id.toString().slice(-6).toUpperCase();
  doc.orderId = `ORD-${lastSix}`;
});

export const Sale = model<ISale>("Sale", saleSchema);