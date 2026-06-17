import { Schema, model, Document, Types } from "mongoose";
import { AvailabilityStatus } from "./constant";

export interface IPriceSnapshot {
  pricePerCarat?: number;
  totalPrice?: number;
  totalCarat?: number;
}

export interface IInquiryBasketItem {
  diamondId: Types.ObjectId;
  quantity: number;
  addedAt?: Date;
  priceSnapshot?: IPriceSnapshot;
  status?: AvailabilityStatus;
}

export interface IInquiryBasket extends Document {
  clientId: Types.ObjectId;
  items: IInquiryBasketItem[];
}

const PriceSnapshotSchema = new Schema<IPriceSnapshot>(
  {
    pricePerCarat: { type: Number },
    totalPrice: { type: Number },
    totalCarat: { type: Number },
  },
  { _id: false }
);

const InquiryBasketItemSchema = new Schema<IInquiryBasketItem>(
  {
    diamondId: {
      type: Schema.Types.ObjectId,
      ref: "Diamond",
      required: true
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1
    },

    addedAt: {
      type: Date,
      default: Date.now
    },

    priceSnapshot: {
      type: PriceSnapshotSchema
    },

    status: {
      type: String,
      enum: Object.values(AvailabilityStatus),
      default: AvailabilityStatus.AVAILABLE
    }
  },
  { _id: false }
);

const inquiryBasketSchema = new Schema<IInquiryBasket>(
  {
    clientId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true
    },

    items: {
      type: [InquiryBasketItemSchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

export default model<IInquiryBasket>("InquiryBasket", inquiryBasketSchema);