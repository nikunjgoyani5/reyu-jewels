import { Schema, model, Document, Types } from "mongoose";
import { InquiryItemStatus , AvailabilityStatus } from "./constant";

export interface IInquiryItem extends Document {
  diamondId: Types.ObjectId;
  quantity: number;
  status : InquiryItemStatus;
  updatedAt?: Date;
}

export interface IInquiry extends Document {
  clientId: Types.ObjectId;
  inquiryId: string;
  inquiryBasket?: Types.ObjectId;
  items: IInquiryItem[];
  message?: string;
  adminNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const inquirySchema = new Schema<IInquiry>(
  {
    clientId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    inquiryId: {
      type: String,
      unique: true,
      index: true
    },
    inquiryBasket: {
      type: Schema.Types.ObjectId,
      ref: "InquiryBasket"
    },
      items: [
      {
        diamondId: {
          type: Schema.Types.ObjectId,
          ref: "Diamond",
          required: true
        },
        quantity: {
          type: Number,
          required: true,
          min: 1
        },
        status: {
          type: String,
          enum: Object.values(InquiryItemStatus),
          default: InquiryItemStatus.PENDING,
        },
        updatedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],
    message: {
      type: String,
      trim: true,
      maxlength: 1000
    },

    adminNote: String,
  },
  { timestamps: true }
);

inquirySchema.pre("save", async function () {
  const doc = this as IInquiry;
  if (doc.inquiryId) return;

  const lastSix = doc._id.toString().slice(-6).toUpperCase();
  doc.inquiryId = `INQ-${lastSix}`;
});

export default model<IInquiry>("Inquiry", inquirySchema);