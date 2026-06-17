import { Schema, model, Document } from "mongoose";
import { ImportStatus } from "./constant";

export type ImportCategory = "Natural" | "Lab Grown";

/* ================= INTERFACE ================= */
export interface IImportSession extends Document {
  filename: string;
  fileUrl: string;
  fileHash: string;
  fileSize: number;

   growthType: ImportCategory;

  totalRecords: number;
  processedRecords: number;
  failedRecords: number;

  status: ImportStatus;

  isImported: boolean;

  startedAt: Date;
  previewCompletedAt?: Date;
  completedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

/* ================= SCHEMA ================= */
const importSessionSchema = new Schema<IImportSession>(
  {
    filename: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },
    fileUrl: {
      type: String,
      required: true,
    },
    fileHash: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    growthType: {
      type: String,
      enum: ["Natural", "Lab Grown"],
      required: true,
    },
    
    totalRecords: {
      type: Number,
      default: 0,
      min: 0,
    },
    processedRecords: {
      type: Number,
      default: 0,
      min: 0,
    },
    failedRecords: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: Object.values(ImportStatus),
      default: ImportStatus.PROCESSING,
    },
    isImported: {
      type: Boolean,
      default: false,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    previewCompletedAt: Date,
    completedAt: Date,
  },
  { timestamps: true }
);

/* ================= INDEXES ================= */

// Dashboard filtering
importSessionSchema.index({ status: 1, createdAt: -1 });

// Partial unique index on fileHash ignoring CANCELLED and FAILED
importSessionSchema.index(
  { fileHash: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: {
        $in: [
          ImportStatus.UPLOADED,
          ImportStatus.PROCESSING,
          ImportStatus.PREVIEW_READY,
          ImportStatus.IMPORTED
        ]
      }
    }
  }
);

export const ImportSession = model<IImportSession>(
  "ImportSession",
  importSessionSchema
);