import { Schema, model, Document } from "mongoose";
import diamondFieldsJson from "../constants/diamondFields.json";

/* ================= INTERFACE ================= */

export interface IDiamond extends Document {
  data: Record<string, any>;
  additionalData?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

/* ================= KNOWN FIELDS ================= */

const KNOWN_FIELDS: string[] = diamondFieldsJson.knownFields;

/* ================= SCHEMA ================= */

const diamondSchema = new Schema<IDiamond>(
  {
    data: {
      type: Schema.Types.Mixed,
      required: true,
    },
    additionalData: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

/* ================= UNIQUE INDEXES ================= */

// These prevent duplicates
diamondSchema.index({ "data.stoneId": 1 }, { unique: true, sparse: true });
diamondSchema.index(
  { "data.certificateNumber": 1 },
  { unique: true, sparse: true }
);

/* ================= SEARCH INDEXES ================= */

diamondSchema.index({ "data.shape": 1, "data.carat": 1 });
diamondSchema.index({ "data.colorType": 1, "data.clarity": 1 });
diamondSchema.index({ "data.pricePerCt": 1 });
diamondSchema.index({ "data.totalPrice": 1 });
diamondSchema.index({ "data.isVisible": 1 });

/* ================= TEXT SEARCH ================= */

diamondSchema.index({
  "data.name": "text",
  "data.stoneId": "text",
  "data.certificateNumber": "text",
});

/* ================= PRE SAVE HOOK ================= */

diamondSchema.pre<IDiamond>("save", function () {
  const diamondData = this.data;

  if (!diamondData) return;

  const extraFields: Record<string, any> = {};

  Object.keys(diamondData).forEach((key) => {
    if (!KNOWN_FIELDS.includes(key)) {
      extraFields[key] = diamondData[key];
      delete diamondData[key];
    }
  });

  if (Object.keys(extraFields).length > 0) {
    this.additionalData = {
      ...this.additionalData,
      ...extraFields,
    };
  }

  /* ================= PRICE CALCULATIONS ================= */

  // Only calculate if not already present (important for Excel imports)

  if (
    !diamondData.pricePerCt &&
    diamondData.rapPrice &&
    diamondData.discount !== undefined
  ) {
    diamondData.pricePerCt =
      diamondData.rapPrice * (1 - diamondData.discount / 100);
  }

  if (
    !diamondData.totalPrice &&
    diamondData.pricePerCt &&
    diamondData.carat
  ) {
    diamondData.totalPrice = diamondData.pricePerCt * diamondData.carat;
  }

  this.markModified("data");
  this.markModified("additionalData");
});

/* ================= MODEL ================= */

export default model<IDiamond>("Diamond", diamondSchema);