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
    AvailabilityStatus,
    CULET_OPTIONS,
    SHADE_OPTIONS,
    BLACK_INCLUSION,
    KeyToSymbol,
    YES_NO,
} from "../../models/constant";
import { countries } from "../../constants/countries";

/**
 * Interface for filter options following label/value structure
 */
interface FilterOption {
    label: string;
    value: string;
}

/**
 * Interface for the entire filter configuration
 */
export interface DiamondFilterConfig {
    shape: FilterOption[];
    growthType: FilterOption[];
    lab: FilterOption[];
    color: FilterOption[]; // White color
    fancyColor: FilterOption[];
    fancySecondaryColor: FilterOption[];
    clarity: FilterOption[];
    cut: FilterOption[];
    polish: FilterOption[];
    symmetry: FilterOption[];
    fluorescence: FilterOption[];
    fluorescenceColor: FilterOption[];
    intensity: FilterOption[];
    overtone: FilterOption[];
    availabilityStatus: FilterOption[];
    culet: FilterOption[];
    shade: FilterOption[];
    blackInclusion: FilterOption[];
    showOnly: FilterOption[];
    stoneType: FilterOption[];
    location: FilterOption[];
    keyToSymbol: FilterOption[];
    eyeClean: FilterOption[];
}

/**
 * Utility function to convert enum to filter options
 */
const enumToOptions = (enumObj: any, useValueAsLabel = false): FilterOption[] => {
    return Object.values(enumObj).map((val: any) => ({
        label: useValueAsLabel ? val : val.toString(),
        value: val.toString()
    }));
};

/**
 * Specialized conversion for DiamondShape to ensure labels are correct
 */
const shapeToOptions = (): FilterOption[] => {
    return Object.values(DiamondShape).map((val) => ({
        label: val,
        value: val
    }));
};

/**
 * Filter configuration for diamond search UI
 * High-quality, backend-managed source of truth for diamond filters.
 */
export const DIAMOND_FILTER_CONFIG: DiamondFilterConfig = {
    shape: shapeToOptions(),
    growthType: enumToOptions(GrowthType),
    lab: enumToOptions(DiamondLab),
    color: enumToOptions(DiamondColor),
    fancyColor: enumToOptions(FANCY_PRIMARY_COLORS),
    fancySecondaryColor: enumToOptions(FANCY_SECONDARY_COLORS),
    clarity: enumToOptions(DiamondClarity),
    cut: enumToOptions(DiamondGrade),
    polish: enumToOptions(DiamondGrade),
    symmetry: enumToOptions(DiamondGrade),
    fluorescence: enumToOptions(Fluorescence),
    fluorescenceColor: enumToOptions(Fluorescence_Color),
    intensity: enumToOptions(FancyIntensity),
    overtone: enumToOptions(Overtone),
    availabilityStatus: enumToOptions(AvailabilityStatus),
    culet: enumToOptions(CULET_OPTIONS),
    shade: enumToOptions(SHADE_OPTIONS),
    blackInclusion: enumToOptions(BLACK_INCLUSION),
    keyToSymbol: enumToOptions(KeyToSymbol),
    eyeClean: enumToOptions(YES_NO),
    showOnly: [
        { label: "Items with Media", value: "withMedia" },
        { label: "Available items", value: "available" }
    ],
    stoneType: [
        { label: "Single Stones", value: "single" },
        { label: "Pairs", value: "pair" }
    ],
    location: countries.map(country => ({
        label: country.name,
        value: country.name
    })),
};
