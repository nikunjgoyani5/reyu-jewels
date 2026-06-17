import { Schema, model, Document, Types } from "mongoose";
import { ChunkStatus } from "./constant";

export interface IImportChunk extends Document {
  importSession: Types.ObjectId;
  chunkNumber: number;

  totalRecords: number;
  processedRecords: number;
  failedRecords: number;

  status: ChunkStatus;

  errorMessage?: string;
  retryCount: number;

  startedAt?: Date;
  completedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const importChunkSchema = new Schema<IImportChunk>(
  {
    importSession: {
      type: Schema.Types.ObjectId,
      ref: "ImportSession",
      required: true,
      index: true,
    },

    chunkNumber: {
      type: Number,
      required: true,
    },

    totalRecords: {
      type: Number,
      required: true,
      min: 0,
    },

    processedRecords: {
      type: Number,
      required: true,
      min: 0,
    },

    failedRecords: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: Object.values(ChunkStatus),
      default: ChunkStatus.PENDING,
      index: true,
    },

    errorMessage: {
      type: String,
      trim: true,
    },

    retryCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    startedAt: Date,

    completedAt: Date,
  },
  { timestamps: true }
);

/* ================= INDEXES ================= */

importChunkSchema.index(
  { importSession: 1, chunkNumber: 1 },
  { unique: true }
);

// importChunkSchema.index({ status: 1 });

export const ImportChunk = model<IImportChunk>(
  "ImportChunk",
  importChunkSchema
);