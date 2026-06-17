/* ================= ENUMS ================= */

// User Enums
export enum BusinessType {
  RETAILER = "RETAILER",
  PRIVATE_JEWELER = "PRIVATE_JEWELER",
  ETAILER = "ETAILER",

  NATURAL_DIAMOND_DEALER = "NATURAL_DIAMOND_DEALER",
  NATURAL_DIAMOND_MANUFACTURER = "NATURAL_DIAMOND_MANUFACTURER",
  NATURAL_DIAMOND_WHOLESALE = "NATURAL_DIAMOND_WHOLESALE",

  LAB_GROWN_DIAMOND_DEALER = "LAB_GROWN_DIAMOND_DEALER",
  LAB_GROWN_DIAMOND_MANUFACTURER = "LAB_GROWN_DIAMOND_MANUFACTURER",
  LAB_GROWN_DIAMOND_WHOLESALE = "LAB_GROWN_DIAMOND_WHOLESALE",

  GEMSTONE_DEALER = "GEMSTONE_DEALER",
  GEMSTONE_MANUFACTURER = "GEMSTONE_MANUFACTURER",
  GEMSTONE_WHOLESALE = "GEMSTONE_WHOLESALE",

  JEWELRY_DEALER = "JEWELRY_DEALER",
  JEWELRY_MANUFACTURER = "JEWELRY_MANUFACTURER",
  JEWELRY_WHOLESALE = "JEWELRY_WHOLESALE",

  DESIGNER = "DESIGNER",
  BENCH_JEWELER = "BENCH_JEWELER",

  BROKER = "BROKER",
  APPRAISER = "APPRAISER",

  PRESS = "PRESS",
  ORGANIZATION = "ORGANIZATION",
  GRADING_LAB = "GRADING_LAB",

  OTHER = "OTHER"
}

// Diamond Enums
export enum AvailabilityStatus {
    AVAILABLE = "Available",
    ON_HOLD = "On-Hold",
    ON_MEMO = "On-Memo",
    SOLD = "Sold",
}

export enum DiamondShape {
    ROUND = "Round",
    CUSHION = "Cushion",
    EMERALD = "Emerald",
    SQ_EMERALD = "Sq. Emerald",
    PRINCESS = "Princess",
    OVAL = "Oval",
    RADIANT = "Radiant",
    PEAR = "Pear",
    HEART = "Heart",
    BAGUETTE = "Baguette",
    TRIANGLE_STEP = "Triangle Step",
    TRILLIANT = "Trilliant",
    MARQUISE = "Marquise",
    ASSCHER = "Asscher",
    SQ_RADIANT = "Sq. Radiant",
    BRILLIANT = "Brilliant",
    TRIANGLE = "Triangle",
    KITE = "Kite",
    HEXAGONAL = "Hexagonal",
    PENTAGONAL = "Pentagonal",
    ROSE = "Rose",
    SHIELD = "Shield",
    TRILLION = "Trillion",

    // 🔥 NEW SHAPES (AS-IS)
    CADILLAC = "CADILLAC",
    CALF_HEAD = "CALF HEAD",
    CUSHION_ROSE = "CUSHION ROSE",
    CUSTOM = "CUSTOM",
    DIAMOND_CUT = "DIAMOND CUT",

    GG_EMERALD = "GG-EMERALD",
    GG_MARQUISE = "GG-MARQUISE",
    GG_OVAL = "GG-OVAL",
    GG_RADIANT = "GG-RADIANT",
    GG_ROUND = "GG-ROUND",

    HALF_MOON = "HALF MOON",
    HEXAGON = "HEXAGON",
    LONG_HEXAGON = "LONG HEXAGON",

    L_MQ_ASHOKA = "L-MQ-ASHOKA",
    L_NORTHERN = "L-NORTHERN",
    L_OVAL = "L-OVAL",
    L_OVL_ASHOKA = "L-OVL-ASHOKA",
    L_PE_ASHOKA = "L-PE-ASHOKA",
    L_PEAR = "L-PEAR",
    L_RADIANT = "L-RADIANT",
    L_SHEILD = "L-SHEILD",

    LADY_HEART = "LADY HEART",
    LOZENGE = "LOZENGE",
    OCTAGON = "OCTAGON",
    OLD_CUT_OVAL = "OLD CUT OVAL",
    S_PEAR = "S-PEAR",
    TIE = "TIE",
    TRAPEZOID = "TRAPEZOID",
    TRI_CUT = "TRI CUT",
    V_SHAPE = "V SHAPE",

    ASHOKA = "ASHOKA",
    PENTAGON_ROSE = "PENTAGON ROSE",
     
    ROSE_CUSHION = "ROSE CUSHION",
    ROSE_LOZENGE = "ROSE LOZENGE",
    ROSE_MARQUISE = "ROSE MARQUISE",
    ROSE_OVAL = "ROSE OVAL",
    ROSE_PEAR = "ROSE PEAR",
    ROSE_RADIANT = "ROSE RADIANT",
    ROSE_ROUND = "ROSE ROUND",
    ROSE_TRIANGULAR = "ROSE TRIANGULAR",
    SQUARE_RADIANT = "SQUARE RADIANT",

    OTHER = "Other"
}

export enum DiamondColor {
    D = "D",
    E = "E",
    F = "F",
    G = "G",
    H = "H",
    I = "I",
    J = "J",
    K = "K",
    L = "L",
    M = "M",
    N = "N",
    O = "O",
    P = "P",
    Q = "Q",
    R = "R",
    S = "S",
    T = "T",
    U = "U",
    V = "V",
    W = "W",
    X = "X",
    Y = "Y",
    Z = "Z",
}

export enum DiamondColorType {
    WHITE = "White",
    FANCY = "Fancy",
}

export enum FANCY_PRIMARY_COLORS {
    YELLOW = "Yellow",
    ORANGE = "Orange",
    PINK = "Pink",
    BLUE = "Blue",
    GREEN = "Green",
    BROWN = "Brown",
    RED = "Red",
    WHITE = "White",
    PURPLE = "Purple",
    GREY = "Grey",
    OLIVE = "Olive",
    BLACK = "Black",
    OTHER = "Other",
}

export enum FANCY_SECONDARY_COLORS {
    YELLOW = "Yellow",
    ORANGE = "Orange",
    PINK = "Pink",
    BLUE = "Blue",
    GREEN = "Green",
    BROWN = "Brown",
    RED = "Red",
    WHITE = "White",
    PURPLE = "Purple",
    GRAY = "Gray",
    OLIVE = "Olive",
    BLACK = "Black",
    OTHER = "Other",
};

export enum FancyIntensity {
    FANCY_DEEP = "Fancy Deep",
    FANCY_DARK = "Fancy Dark",
    FANCY_VIVID = "Fancy Vivid",
    FANCY_INTENSE = "Fancy Intense",
    FANCY = "Fancy",
    FANCY_LIGHT = "Fancy Light",
    LIGHT = "Light",
    VERY_LIGHT = "Very Light",
    VERY_FAINT = "Very Faint",
    FAINT = "Faint",
    NONE = "None",
}

export enum Overtone {
    NONE = "None",
    YELLOW = "Yellow",
    ORANGY = "Orangy",
    PINK = "Pink",
    PINKISH = "Pinkish",
    VIOLETISH = "Violetish",
    BLUE = "Blue",
    BLUEISH = "Blueish",
    RED = "Red",
    REDDISH = "Reddish",
    GREEN = "Green",
    GREENISH = "Greenish",
    PURPLE = "Purple",
    PURPLISH = "Purplish",
    GRAY = "Gray",
    GRAYISH = "Grayish",
    BLACK = "Black",
    BROWN = "Brown",
    BROWNISH = "Brownish",
    CHAMPAGNE = "Champagne",
    COGNAC = "Cognac",
    CHAMELEON = "Chameleon",
    WHITE = "White",
    OTHER = "Other",
}

export enum DiamondClarity {
    FL = "FL",
    IF = "IF",
    VVS1 = "VVS1",
    VVS2 = "VVS2",
    VS1 = "VS1",
    VS2 = "VS2",
    SI1 = "SI1",
    SI2 = "SI2",
    SI3 = "SI3",
    I1 = "I1",
    I2 = "I2",
    I3 = "I3",
    I5 = "I5",
}

export enum DiamondGrade {
    IDEAL = "Ideal",
    EXCELLENT = "Excellent",
    VERY_GOOD = "Very Good",
    GOOD = "Good",
    FAIR = "Fair",
    POOR = "Poor",
}

export enum Fluorescence {
    NONE = "None",
    VERY_SLIGHT = "Very Slight",
    SLIGHT = "Slight",
    FAINT = "Faint",
    MEDIUM = "Medium",
    STRONG = "Strong",
    VERY_STRONG = "Very Strong",
}

export enum Fluorescence_Color {
    NONE = "None",
    BLUE = "Blue",
    YELLOW = "Yellow",
    WHITE = "White",
    ORANGE = "Orange",
    GREEN = "Green",
    OTHER = "Other",
}

export enum KeyToSymbol {
    BEARDING = "Bearding",
    BROWN_PATCH_OF_COLOR = "Brown Patch of Color",
    BRUISE = "Bruise",
    CAVITY = "Cavity",
    CHIP = "Chip",
    CLEAVAGE = "Cleavage",
    CLOUD = "Cloud",
    CRYSTAL = "Crystal",
    CRYSTAL_SURFACE = "Crystal Surface",
    EXTRA_FACET = "Extra Facet",
    FEATHER = "Feather",
    FLUX_REMNANT = "Flux Remnant",
    INDENTED_NATURAL = "Indented Natural",
    INTERNAL_GRAINING = "Internal Graining",
    INTERNAL_LASER_DRILLING = "Internal Laser Drilling",
    KNOT = "Knot",
    LASER_DRILL_HOLE = "Laser Drill Hole",
    MANUFACTURING_REMNANT = "Manufacturing Remnant",
    MINOR_DETAILS_OF_POLISH = "Minor Details of Polish",
    NATURAL = "Natural",
    NEEDLE = "Needle",
    NO_INCLUSIONS = "No Inclusions",
    PINPOINT = "Pinpoint",
    REFLECTING_SURFACE_GRAINING = "Reflecting Surface Graining",
    SURFACE_GRAINING = "Surface Graining",
    TWINS_WISP = "Twinning Wisp",
    ETCH_CHANNEL = "Etch Channel",
    OTHER = "Other",
    NONE = "None",
}

export enum DiamondLab {
    GIA = "GIA",
    IGI = "IGI",
    HRD = "HRD",
    MOX = "MOX",
    OTHER = "Other",
    NONE = "None",
    NON_CERT = "Non-Cert",
    WISE = "WISE",
}

export enum TreatmentType {
    NATURAL = "Natural",
    LAB_GROWN = "Lab Grown",
    UNKNOWN = "Unknown",
}

export enum GrowthType {
    CVD = "CVD",
    HPHT = "HPHT",
    NATURAL = "Natural"
}

export enum GIRDLE_OPTIONS {
    EXTREMELY_THIN = "Extremely Thin",
    VERY_THIN = "Very Thin",
    THIN = "Thin",
    MEDIUM = "Medium",
    SLIGHTLY_THICK = "Slightly Thick",
    THICK = "Thick",
    VERY_THICK = "Very Thick",
    EXTREMELY_THICK = "Extremely Thick",
    NONE = "None",
}

export enum GIRDLE_CONDITION {
    FACETED = "Faceted",
    BRUTED = "Bruted",
    POLISHED = "Polished",
    ROUGH = "Rough",
    NATURAL = "Natural",
    NONE = "None",
    NORMAL = "Normal",
    OTHER = "Other",
}

export enum YES_NO {
    YES = "Yes",
    NO = "No",
}

export enum SHADE_OPTIONS {
    NONE = "None",
    VERY_LIGHT_BROWN = "Very Light Brown",
    LIGHT_BROWN = "Light Brown",
    BROWN = "Brown",
    VERY_LIGHT_GREEN = "Very Light Green",
    LIGHT_GREEN = "Light Green",
    GREEN = "Green",
    GREY = "Grey",
    BLACK = "Black",
    MIX = "Mix",
    OTHER = "Other",
};

export enum BLACK_INCLUSION {
    NONE = "None",
    LIGHT = "Light",
    MEDIUM = "Medium",
    HEAVY = "Heavy",
    VERY_HEAVY = "Very Heavy",
};

export enum CULET_OPTIONS {
    NONE = "None",
    VERY_SMALL = "Very Small",
    SMALL = "Small",
    MEDIUM = "Medium",
    SLIGHTLY_LARGE = "Slightly Large",
    LARGE = "Large",
    VERY_LARGE = "Very Large",
    EXTREMELY_LARGE = "Extremely Large",
    POINTED = "Pointed",
    LONG = "Long",
};


// Import Session Enums
export enum ImportStatus {
    UPLOADED = "UPLOADED",
    PROCESSING = "PROCESSING",
    PREVIEW_READY = "PREVIEW_READY",
    IMPORTED = "IMPORTED",
    FAILED = "FAILED",
    CANCELLED = "CANCELLED",
}


// Batch History Enums
export enum ChunkStatus {
    PENDING = "PENDING",
    PROCESSING = "PROCESSING",
    COMPLETED = "COMPLETED",
    FAILED = "FAILED",
    PARTIAL = "PARTIAL",
}

export enum InquiryItemStatus {
  PENDING = "Pending",
  REJECTED = "Rejected",
  ORDERED = "Ordered",
}

export enum SaleStatus {
  CONFIRMED = "Confirmed",
  DISPUTED = "Disputed",
  CANCELLED = "Cancelled",
}