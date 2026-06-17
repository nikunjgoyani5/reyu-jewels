import { Schema, model, Document } from "mongoose";

/* ================= INTERFACE ================= */

export interface IContact extends Document {
  fullName: string;
  email: string;
  phoneNo: string;
  message: string;
  isResolved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/* ================= SCHEMA ================= */

const contactSchema = new Schema<IContact>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Invalid email format"],
    },

    phoneNo: {
      type: String,
      required: true,
      trim: true,
      minlength: 7,
      maxlength: 15,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 1000,
    },

    // Optional but recommended for admin dashboard
    isResolved: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

/* ================= INDEXES ================= */

// For admin filtering
contactSchema.index({ createdAt: -1 });
contactSchema.index({ isResolved: 1 });

/* ================= MODEL ================= */

export const Contact = model<IContact>("Contact", contactSchema);