// ─── stockFormOptions.ts ──────────────────────────────────────────────────────
// All dropdown / list options for AddManualStockForm

import { countries } from "./countries";

export const SHAPES = [
  "Round", "Cushion", "Emerald", "Sq. Emerald", "Princess",
  "Oval", "Radiant", "Pear", "Heart", "Baguette",
  "Triangle Step", "Trilliant", "Marquise", "Asscher", "Sq. Radiant",
  "Brilliant", "Triangle", "Kite", "Hexagonal", "Pentagonal",
  "Rose", "Shield", "Trillion", "Cadillac", "Calf Head",
  "Cushion Rose", "Custom", "Diamond Cut", "Gg-Emerald", "Gg-Marquise",
  "Gg-Oval", "Gg-Radiant", "Gg-Round", "Half Moon", "Hexagon",
  "Long Hexagon", "L-Mq-Ashoka", "L-Northern", "L-Oval", "L-Ovl-Ashoka",
  "L-Pe-Ashoka", "L-Pear", "L-Radiant", "L-Sheild", "Lady Heart",
  "Lozenge", "Octagon", "Old Cut Oval", "S-Pear", "Tie",
  "Trapezoid", "Tri Cut", "V Shape", "Ashoka", "Pentagon Rose",
  "Rose Cushion", "Rose Lozenge", "Rose Marquise", "Rose Oval", "Rose Pear",
  "Rose Radiant", "Rose Round", "Rose Triangular", "Square Radiant", "Other"
];

export const WHITE_COLORS = [
  "D","E","F","G","H","I","J","K","L","M",
  "N","O","P","Q","R","S","T","U","V","W","X","Y","Z",
];

export const FANCY_PRIMARY_COLORS = [
  "Yellow","Orange","Pink","Blue","Green","Brown",
  "Red","White","Purple","Gray","Grey","Olive","Black","Other",
];

export const FANCY_SECONDARY_COLORS = [
  "Yellow","Orange","Pink","Blue","Green","Brown",
  "Red","White","Purple","Gray","Grey","Olive","Black","Other",
];

export const OVERTONES = [
  "None", "Yellow", "Yellowish", "Orange", "Orangy", "Orangish", "Pink", "Pinkish",
  "Violet", "Violetish", "Blue", "Bluish", "Red", "Reddish", "Green", "Greenish",
  "Purple", "Purplish", "Gray", "Grayish", "Grey", "Greyish", "Black", "Brown",
  "Brownish", "Champagne", "Cognac", "Chameleon", "White",
  "Yellowish Green", "Greenish Yellow", "Bluish Green", "Greenish Blue",
  "Purplish Pink", "Pinkish Purple", "Purplish Red", "Reddish Purple",
  "Orangy Yellow", "Yellowish Orange", "Pinkish Orange", "Orangy Pink",
  "Brownish Yellow", "Yellowish Brown", "Other",
];

export const INTENSITIES = [
  "Fancy Deep","Fancy Dark","Fancy Vivid","Fancy Intense",
  "Fancy","Fancy Light","Light","Very Light","Very Faint","Faint","None",
];

export const CLARITIES = [
  "FL","IF","VVS1","VVS2","VS1","VS2","SI1","SI2","SI3","I1","I2","I3","I4","I5",
];

export const GRADE_OPTIONS = [
  "Ideal","Excellent","Very Good","Good","Fair","Poor",
];

export const FLUOR_INTENSITY = [
  "None","Very Slight","Slight","Faint","Medium","Strong","Very Strong",
];

export const FLUOR_COLOR = [
  "None","Blue","Yellow","White","Orange","Green","Other",
];

export const LAB_OPTIONS = ["GIA","IGI","HRD","MOX","Other","None","Wise"];

export const STATUS_OPTIONS = ["Available","On-Hold","On-Memo","Sold"];

export const GROWTH_TYPES = ["Natural","CVD","HPHT"];
export const DIAMOND_TYPES =  ["Natural", "Lab Grown"];

export const COUNTRIES = countries.map((country) => country.name);

export const GIRDLE_OPTIONS = [
  "Extremely Thin","Very Thin","Thin","Medium",
  "Slightly Thick","Thick","Very Thick","Extremely Thick","None",
];

export const GIRDLE_COND = ["Faceted","Bruted","Polished","Rough","Natural","None","Normal","Other"];

export const CULET_OPTIONS = [
  "None","Very Small","Small","Medium","Slightly Large",
  "Large","Very Large","Extremely Large","Pointed","Long",
];

export const BGM_OPTIONS = ["Yes","No"];

export const YES_NO = ["Yes","No"];

export const SHADE_OPTIONS = [
  "None","Very Light Brown","Light Brown","Brown",
  "Very Light Green","Light Green","Green",
  "Grey","Black","Mix","Other",
];

export const BLACK_INC = ["None","Light","Medium","Heavy","Very Heavy"];

export const KEY_TO_SYMBOL_OPTIONS = [
  "Bearding","Brown Patch of Color","Bruise","Cavity","Chip","Cleavage",
  "Cloud","Crystal","Crystal Surface","Extra Facet","Feather","Flux Remnant",
  "Indented Natural","Internal Graining","Internal Laser Drilling","Knot",
  "Laser Drill Hole","Manufacturing Remnant","Minor Details of Polish",
  "Natural","Needle","No Inclusions","Pinpoint","Reflecting Surface Graining",
  "Surface Graining","Twinning Wisp","Etch Channel","Other","None",
];

export const MAX_DIAMOND_IMAGES = 5;
export const MIN_DIAMOND_IMAGES = 1;