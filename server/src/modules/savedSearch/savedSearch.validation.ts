import { z } from "zod";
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
} from "../../models/constant";

const filterSchema = z.object({
  shape: z.array(z.enum(Object.values(DiamondShape))).optional(),

  // Color type
  colorType: z.array(z.enum(["White", "Fancy"])).optional(),

  // White diamond colors
  whiteColor: z.array(z.enum(Object.values(DiamondColor))).optional(),

  // Fancy diamond colors
  fancyPrimaryColor: z.array(z.enum(Object.values(FANCY_PRIMARY_COLORS))).optional(),
  fancySecondaryColor: z.array(z.enum(Object.values(FANCY_SECONDARY_COLORS))).optional(),
  fancyIntensity: z.array(z.enum(Object.values(FancyIntensity))).optional(),
  overtone: z.array(z.enum(Object.values(Overtone))).optional(),

  clarity: z.array(z.enum(Object.values(DiamondClarity))).optional(),
  cut: z.array(z.enum(Object.values(DiamondGrade))).optional(),
  polish: z.array(z.enum(Object.values(DiamondGrade))).optional(),
  symmetry: z.array(z.enum(Object.values(DiamondGrade))).optional(),

  fluorescenceIntensity: z.array(z.enum(Object.values(Fluorescence))).optional(),
  fluorescenceColor: z.array(z.enum(Object.values(Fluorescence_Color))).optional(),

  lab: z.array(z.enum(Object.values(DiamondLab))).optional(),
  growthType: z.array(z.enum(Object.values(GrowthType))).optional(),
  treat: z.array(z.enum(Object.values(TreatmentType))).optional(),

  // Numeric ranges
  caratMin: z.number().min(0).optional(),
  caratMax: z.number().min(0).optional(),
  priceMin: z.number().min(0).optional(),
  priceMax: z.number().min(0).optional(),
  depthMin: z.number().min(0).optional(),
  depthMax: z.number().min(0).optional(),
  tableMin: z.number().min(0).optional(),
  tableMax: z.number().min(0).optional(),
  ratioMin: z.number().min(0).optional(),
  ratioMax: z.number().min(0).optional(),

  location: z.array(z.string()).optional(),

  // Advanced filters
  girdleMin: z.number().min(0).optional(),
  girdleMax: z.number().min(0).optional(),
  girdleCondition: z.array(z.enum(Object.values(GIRDLE_CONDITION))).optional(),

  crownAngleMin: z.number().min(0).optional(),
  crownAngleMax: z.number().min(0).optional(),
  crownHeightMin: z.number().min(0).optional(),
  crownHeightMax: z.number().min(0).optional(),

  pavilionAngleMin: z.number().min(0).optional(),
  pavilionAngleMax: z.number().min(0).optional(),
  pavilionHeightMin: z.number().min(0).optional(),
  pavilionHeightMax: z.number().min(0).optional(),

  culet: z.array(z.enum(Object.values(CULET_OPTIONS))).optional(),

  measLengthMin: z.number().min(0).optional(),
  measLengthMax: z.number().min(0).optional(),
  measWidthMin: z.number().min(0).optional(),
  measWidthMax: z.number().min(0).optional(),
  measHeightMin: z.number().min(0).optional(),
  measHeightMax: z.number().min(0).optional(),

  starLengthMin: z.number().min(0).optional(),
  starLengthMax: z.number().min(0).optional(),
  lowerHalfLengthMin: z.number().min(0).optional(),
  lowerHalfLengthMax: z.number().min(0).optional(),

  eyeClean: z.enum(Object.values(YES_NO)).optional(),
  milky: z.enum(Object.values(YES_NO)).optional(),

  shade: z.array(z.enum(Object.values(SHADE_OPTIONS))).optional(),
  blackInclusion: z.array(z.enum(Object.values(BLACK_INCLUSION))).optional(),
});

export const createSavedSearchSchema = z.object({
  name: z.string().min(1).max(100),
  filters: filterSchema,
  isDefault: z.boolean().optional(),
});

export const updateSavedSearchSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  filters: filterSchema.partial().optional(),
  isDefault: z.boolean().optional(),
});

export const applySavedSearchSchema = z.object({
  savedSearchId: z.string().cuid().or(z.string().length(24)),
});

export const deleteSavedSearchSchema = z.object({
  savedSearchId: z.string().min(1, "Saved search ID is required"),
});