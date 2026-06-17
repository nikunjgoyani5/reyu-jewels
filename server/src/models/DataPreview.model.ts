import { Schema, model, Document, Types } from "mongoose";

export interface IDataPreview extends Document {
  importSession: Types.ObjectId;
  chunkNumber: number;
  certificateNumber: string;
  rawData: Record<string, any>;
  mappedData?: { data: Record<string, any>; additionalData?: Record<string, any> };
  isValid: boolean;
  validationErrors?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const dataPreviewSchema = new Schema<IDataPreview>({
  importSession: { type: Schema.Types.ObjectId, ref: "ImportSession", required: true, index: true },
  chunkNumber: { type: Number, required: true, min: 0 },
  certificateNumber: {
    type: String,
    required: true,
    default: () => {
      const now = new Date();
      const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
      const rand = Math.floor(1000 + Math.random() * 9000);
      return `NC-${ymd}-${rand}`;
    }
  },
  rawData: { type: Schema.Types.Mixed, required: true },
  mappedData: {
    data: { type: Schema.Types.Mixed, required: true },
    additionalData: { type: Schema.Types.Mixed, default: {} },
  },
  isValid: { type: Boolean, default: true },
  validationErrors: { type: [String], default: [] },
}, { timestamps: true });

dataPreviewSchema.index({ importSession: 1, certificateNumber: 1 }, { unique: true });
dataPreviewSchema.index({ importSession: 1, isValid: 1 });
dataPreviewSchema.index({ importSession: 1, chunkNumber: 1 });

export const DataPreview = model<IDataPreview>("DataPreview", dataPreviewSchema);