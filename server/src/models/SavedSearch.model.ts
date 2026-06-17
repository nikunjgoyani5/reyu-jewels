import { Schema, model, Document, Types } from "mongoose";
import {
  DiamondShape,
  DiamondColor,
  FANCY_PRIMARY_COLORS,
  FANCY_SECONDARY_COLORS,
  FancyIntensity,
  Overtone,
  DiamondClarity,
  DiamondGrade,
  Fluorescence,
  Fluorescence_Color,
  DiamondLab,
  GrowthType,
  TreatmentType,
  CULET_OPTIONS,
  GIRDLE_CONDITION,
  YES_NO,
  SHADE_OPTIONS,
  BLACK_INCLUSION,
} from "./constant";

export interface ISavedSearch extends Document {
  user: Types.ObjectId;
  name: string;
  filters: Record<string, any>;
  isDefault: boolean;
  lastUsedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const filterSchema = new Schema({
  shape: { type: [String], enum: Object.values(DiamondShape) },

  // Color Type (White / Fancy)
  colorType: { type: [String], enum: ["White", "Fancy"] },

  // White diamonds
  whiteColor: { type: [String], enum: Object.values(DiamondColor) },

  // Fancy diamonds
  fancyPrimaryColor: { type: [String], enum: Object.values(FANCY_PRIMARY_COLORS) },
  fancySecondaryColor: { type: [String], enum: Object.values(FANCY_SECONDARY_COLORS) },
  fancyIntensity: { type: [String], enum: Object.values(FancyIntensity) },
  overtone: { type: [String], enum: Object.values(Overtone) },

  clarity: { type: [String], enum: Object.values(DiamondClarity) },
  cut: { type: [String], enum: Object.values(DiamondGrade) },
  polish: { type: [String], enum: Object.values(DiamondGrade) },
  symmetry: { type: [String], enum: Object.values(DiamondGrade) },

  fluorescenceIntensity: { type: [String], enum: Object.values(Fluorescence) },
  fluorescenceColor: { type: [String], enum: Object.values(Fluorescence_Color) },
  lab: { type: [String], enum: Object.values(DiamondLab) },

  growthType: { type: [String], enum: Object.values(GrowthType) },
  treat: { type: [String], enum: Object.values(TreatmentType) },

  // Numeric range filters
  caratMin: { type: Number, min: 0 },
  caratMax: { type: Number, min: 0 },
  priceMin: { type: Number, min: 0 },
  priceMax: { type: Number, min: 0 },
  depthMin: { type: Number, min: 0 },
  depthMax: { type: Number, min: 0 },
  tableMin: { type: Number, min: 0 },
  tableMax: { type: Number, min: 0 },
  ratioMin: { type: Number, min: 0 },
  ratioMax: { type: Number, min: 0 },

  location: { type: [String] },

  // Advanced filters
  girdleMin: { type: Number, min: 0 },
  girdleMax: { type: Number, min: 0 },
  girdleCondition: { type: [String], enum: Object.values(GIRDLE_CONDITION) },

  crownAngleMin: { type: Number, min: 0 },
  crownAngleMax: { type: Number, min: 0 },
  crownHeightMin: { type: Number, min: 0 },
  crownHeightMax: { type: Number, min: 0 },
  pavilionAngleMin: { type: Number, min: 0 },
  pavilionAngleMax: { type: Number, min: 0 },
  pavilionHeightMin: { type: Number, min: 0 },
  pavilionHeightMax: { type: Number, min: 0 },

  culet: { type: [String], enum: Object.values(CULET_OPTIONS) },

  measLengthMin: { type: Number, min: 0 },
  measLengthMax: { type: Number, min: 0 },
  measWidthMin: { type: Number, min: 0 },
  measWidthMax: { type: Number, min: 0 },
  measHeightMin: { type: Number, min: 0 },
  measHeightMax: { type: Number, min: 0 },

  starLengthMin: { type: Number, min: 0 },
  starLengthMax: { type: Number, min: 0 },
  lowerHalfLengthMin: { type: Number, min: 0 },
  lowerHalfLengthMax: { type: Number, min: 0 },

  eyeClean: { type: String, enum: Object.values(YES_NO) },
  milky: { type: String, enum: Object.values(YES_NO) },
  shade: { type: [String], enum: Object.values(SHADE_OPTIONS) },
  blackInclusion: { type: [String], enum: Object.values(BLACK_INCLUSION) },
});

const savedSearchSchema = new Schema<ISavedSearch>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    filters: { type: filterSchema, default: {} },
    isDefault: { type: Boolean, default: false },
    lastUsedAt: { type: Date },
  },
  { timestamps: true }
);

// Validate numeric ranges
savedSearchSchema.pre("validate", function (this: ISavedSearch) {
  const numericRanges: [string, string][] = [
    ["caratMin", "caratMax"],
    ["priceMin", "priceMax"],
    ["depthMin", "depthMax"],
    ["tableMin", "tableMax"],
    ["ratioMin", "ratioMax"],
    ["girdleMin", "girdleMax"],
    ["crownAngleMin", "crownAngleMax"],
    ["crownHeightMin", "crownHeightMax"],
    ["pavilionAngleMin", "pavilionAngleMax"],
    ["pavilionHeightMin", "pavilionHeightMax"],
    ["measLengthMin", "measLengthMax"],
    ["measWidthMin", "measWidthMax"],
    ["measHeightMin", "measHeightMax"],
    ["starLengthMin", "starLengthMax"],
    ["lowerHalfLengthMin", "lowerHalfLengthMax"],
  ];

  for (const [minKey, maxKey] of numericRanges) {
    const min = this.filters?.[minKey];
    const max = this.filters?.[maxKey];

    if (min != null && max != null && max < min) {
      throw new Error(`${maxKey} must be greater than or equal to ${minKey}`);
    }
  }
});

// Indexes
savedSearchSchema.index(
  { user: 1, isDefault: 1 },
  { unique: true, partialFilterExpression: { isDefault: true } }
);

savedSearchSchema.index({ user: 1, createdAt: -1 });

export const SavedSearch = model<ISavedSearch>("SavedSearch", savedSearchSchema);

export default SavedSearch;