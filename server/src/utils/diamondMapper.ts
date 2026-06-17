import diamondFieldsJson from "../constants/diamondFields.json";
import {
  DiamondShape,
  DiamondColor,
  DiamondClarity,
  DiamondGrade,
  Fluorescence,
  Fluorescence_Color,
  DiamondLab,
  AvailabilityStatus,
  KeyToSymbol,
  GIRDLE_CONDITION,
  CULET_OPTIONS,
  DiamondColorType,
  FANCY_PRIMARY_COLORS,
  FANCY_SECONDARY_COLORS,
  FancyIntensity,
  GrowthType,
} from "../models/constant";

export interface ProcessedDiamondData {
  data: Record<string, any>;
  additionalData: Record<string, any>;
  isValid: boolean;
  validationErrors: string[];
}

/* ================= 🔥 NEW NORMALIZERS ================= */
const normalizeKey = (key: string) => {
  return key
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[%]/g, " %")
    .replace(/\s+/g, " ");
};

const normalizeRawValue = (value: any) => {
  if (typeof value === "string") return value.trim();
  return value;
};

/* ================= NORMALIZATION MAPS ================= */
const shapeMap: Record<string, string> = {
  ROUND: "Round", RD: "Round",
  OVAL: "Oval",
  PRINCESS: "Princess", PR: "Princess",
  CUSHION: "Cushion", CUS: "Cushion",
  EMERALD: "Emerald", EM: "Emerald",
  ASSCHER: "Asscher", AS: "Asscher",
  RADIANT: "Radiant", RAD: "Radiant",
  PEAR: "Pear", PS: "Pear",
  HEART: "Heart", HRT: "Heart",
  MARQUISE: "Marquise", MQ: "Marquise",
  BAGUETTE: "Baguette",
  TRILLION: "Trillion", TRIANGLE: "Triangle",
  "SQUARE EMERALD": "Sq. Emerald",
  "SQ EMERALD": "Sq. Emerald",
  "SQ. EMERALD": "Sq. Emerald",
  CADILLAC: "CADILLAC",
  "CALF HEAD": "CALF HEAD",
  "CUSHION ROSE": "CUSHION ROSE",
  CUSTOM: "CUSTOM",
  "DIAMOND CUT": "DIAMOND CUT",

  "GG-EMERALD": "GG-EMERALD",
  "GG-MARQUISE": "GG-MARQUISE",
  "GG-OVAL": "GG-OVAL",
  "GG-RADIANT": "GG-RADIANT",
  "GG-ROUND": "GG-ROUND",

  "HALF MOON": "HALF MOON",
  HEXAGON: "HEXAGON",
  "LONG HEXAGON": "LONG HEXAGON",

  "L-MQ-ASHOKA": "L-MQ-ASHOKA",
  "L-NORTHERN": "L-NORTHERN",
  "L-OVAL": "L-OVAL",
  "L-OVL-ASHOKA": "L-OVL-ASHOKA",
  "L-PE-ASHOKA": "L-PE-ASHOKA",
  "L-PEAR": "L-PEAR",
  "L-RADIANT": "L-RADIANT",
  "L-SHEILD": "L-SHEILD",

  "LADY HEART": "LADY HEART",
  LOZENGE: "LOZENGE",
  OCTAGON: "OCTAGON",
  "OLD CUT OVAL": "OLD CUT OVAL",
  "S-PEAR": "S-PEAR",
  TIE: "TIE",
  TRAPEZOID: "TRAPEZOID",
  "TRI CUT": "TRI CUT",
  "V SHAPE": "V SHAPE",
};

const gradeMap: Record<string, string> = {
  EX: "Excellent", EXCELLENT: "Excellent",
  VG: "Very Good", "VERY GOOD": "Very Good",
  G: "Good", GOOD: "Good", GD : "Good",
  A: "Average", AVERAGE: "Average",
  F: "Fair", FAIR: "Fair", FR : "Fair",
  P: "Poor", POOR: "Poor", PO : "Poor",
  ID: "Ideal", IDEAL: "Ideal",  
};

// Fluorescence short forms
const fluorescenceMap: Record<string, string> = {
  N: "None", NON: "None", NONE: "None",
   SLT: "Slight", SLIGHT: "Slight",
  VSL: "Very Slight", "VERY SLIGHT": "Very Slight",
  FNT: "Faint", FAINT: "Faint",
  MED: "Medium", MEDIUM: "Medium",
  STG: "Strong", STRONG: "Strong",
  VST: "Very Strong", "VERY STRONG": "Very Strong",
};

const culetMap: Record<string, string> = {
  NON: "None", NONE: "None", N: "None",
  VS: "Very Small", VERYSMALL: "Very Small",
  S: "Small", M: "Medium",
  SL: "Slightly Large", L: "Large",
};


const certificateUrlMap: Record<string, string> = {
  GIA: "https://www.gia.edu/report-check?reportno=",
  IGI: "https://www.igi.org/reports/verify-your-report?r=",
  HRD: "https://my.hrdantwerp.com/?record_number=",
  MOX: "https://www.moxdiamonds.com/verify-report?report_no=",
  WISE: "https://verify.wisecertificates.com/?certificate_number=",
};

/* ================= HELPERS ================= */
const normalizeValue = (value: any, map: Record<string, string>) => {
  if (!value) return undefined;
  const key = String(value).toUpperCase().trim();
  return map[key] || value;
};

const normalizeDiscount = (discount: any): number | undefined => {
  if (!discount) return undefined;
  const num = Number(discount);
  return isNaN(num) ? undefined : Math.abs(num);
};

const getEnumValue = (
  value: any,
  enumObj: any,
  fieldName: string,
  validationErrors: string[]
): string | undefined => {
  if (!value) return undefined;
  const normalized = String(value).trim().toLowerCase();
  const match = Object.values(enumObj).find(
    (v) => String(v).toLowerCase() === normalized
  );
  if (!match) validationErrors.push(`Invalid ${fieldName}: ${value}`);
  return match as string;
};

const parseMeasurement = (value: string) => {
  if (!value) return undefined;

  const cleaned = value.replace(/[×*]/g, "x").trim();
  const parts = cleaned.split("x").map((p) => p.trim());

  const result: any = {};

  if (parts[0]?.includes("-")) {
    const [min, max] = parts[0].split("-").map(Number);
    result.length = { min, max };
  } else {
    const num = Number(parts[0]);
    result.length = { min: num, max: num };
  }

  if (parts[1]) result.width = Number(parts[1]);
  if (parts[2]) result.height = Number(parts[2]);

  return result;
};

/* ================= COLUMN ALIASES ================= */
const columnAliases: Record<string, string> = {
  "SR.NO.": "Sr.No",
  "Stone Id": "StoneID",
  "Status": "Status",
  "Certified": "Cert",
  "Cert No": "Report Number",
  "Report No": "Report Number",
  "Video URL": "Video Link_1",
  "Size Range": "SizeRange",
  "Shape": "Shape",
  "Size": "Size",
  "Clarity": "Clarity",
  "Color": "Color",
  "Cut": "Cut",
  "Polish": "Pol",
  "Symm": "Sym",
  "Fluorescence": "Flo",
  "RapRate": "Rap Price",
  "Disc%": "Disc %",
  "Price/Ct": "Price/Ct",
  "Net Amt": "Amount",
  "Type": "Type",
  "type": "Type",
  "growth type": "Type",
  "Growth Type": "Type",
  "City": "Country",
  "Measurement": "Measurement",
  stoneid: "StoneID",
  "stone id": "StoneID",
  "certificate number": "Report Number",
  "cert no": "Report Number",
  lab: "Cert",
  certified: "Cert",
  "video link": "Video Link_1",
  "video url": "Video Link_1",
  "price/ct": "Price/Ct",
  "disc %": "Disc %",
  amount: "Amount",
  "Amount": "Amount",
  shape: "Shape",
  size: "Size",
  col: "Color",
  color: "Color",
  colour: "Color",
  "diamond color": "Color",
  clarity: "Clarity",
  cut: "Cut",
  pol: "Pol",
  polish: "Pol",
  sym: "Sym",
  symm: "Sym",
  flo: "Flo",
  "fluor color": "Fluor Color",
  status: "Status",
  "key to symbol": "Key To Symbol",
  "girdle condition": "Girdle Condition",
  culet: "Culet",
  country: "Country",
  city: "Country",
  depth: "Depth",
  table: "Table",
  girdle: "Girdle",
  "girdle%": "Girdle%",
  "c.a": "C.A",
  "c.h": "C.H",
  "p.a": "P.A",
  "p.h": "P.H",
  l: "L",
  w: "W",
  h: "H",
  "str ln": "Str Ln",
  "lr half": "Lr Half",
  ratio: "Ratio",
  milky: "Milky",
  images: "Images",
  "Image Link": "Images",
  "Comments": "Comments",
  comments: "Comments",
  "R Comments" : "Comments",
  "id": "StoneID",
  "symmetry": "Sym",

  "fluorescence": "Flo",
  "fluor": "Flo",
  "cert": "Cert",
  "certificate": "Report Number",
  "video": "Video Link_1",
  "location": "Country",
  "measurements": "Measurement",
  "depth %": "Depth",
  "table %": "Table",
  "price per ct": "Price/Ct",
  "discount": "Disc %",
  "net amt": "Amount",
  "rate" : "Price/Ct",
  "$ PER CT": "Price/Ct",
  "TOTAL $" : "Amount",
  "rap price": "Rap Price",
  "CA": "C.A",
  "CH": "C.H",
  "PA": "P.A",
  "PH": "P.H",
  "Fls": "Flo",
  "fls": "Flo",
  "shade" : "Shade",
  "Shade" : "Shade",
};

/* ================= MAIN MAPPING FUNCTION ================= */
export const mapExcelToDiamond = (
  row: Record<string, any>,
  knownFields: string[] = diamondFieldsJson.knownFields,
  growthType?: string
): ProcessedDiamondData => {
  const data: Record<string, any> = {};
  const additionalData: Record<string, any> = {};
  const validationErrors: string[] = [];

  if (growthType) data.growthType = growthType;

  /* ================= 🔥 ADD THIS ================= */
  const normalizeKey = (key: string) =>
    key.toString().trim().toLowerCase().replace(/\s+/g, " ");

  const normalizeRawValue = (value: any) =>
    typeof value === "string" ? value.trim() : value;

  /* ================= UPDATED NORMALIZATION ================= */
  const normalizedRow: Record<string, any> = {};
  Object.entries(row).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;

    const rawKey = key.toString().trim();
    const normalizedKey = normalizeKey(rawKey);

    const mappedHeader =
      columnAliases[normalizedKey] ||   // 🔥 NEW
      columnAliases[rawKey] ||          // OLD fallback
      rawKey;

    normalizedRow[mappedHeader] = normalizeRawValue(value);
  });

  const fieldMapping: Record<string, string> = {
    StoneID: "stoneId",
    Shape: "shape",
    Size: "carat",
    "Carat": "carat",
    "Size Range": "carat",
    Color: "color",
    Clarity: "clarity",
    Cut: "cut",
    Pol: "polish",
    Sym: "symmetry",
    Flo: "fluorIntensity",
    "Fluor Color": "fluorColor",
    Cert: "cert",
    "Report Number": "certificateNumber",
    "Price/Ct": "pricePerCt",
    "Disc %": "discount",
    Amount: "totalPrice",
    "Rap Price": "rapPrice",
    Status: "availabilityStatus",
    "Key To Symbol": "keyToSymbol",
    "Girdle Condition": "girdleCondition",
    Culet: "culet",
    Country: "location",
    Depth: "depth",
    Table: "table",
    Girdle: "girdle",
    "Girdle%": "girdlePercentage",
    "C.A": "crownAngle",
    "C.H": "crownHeight",
    "P.A": "pavilionAngle",
    "P.H": "pavilionHeight",
    L: "measLength",
    W: "measWidth",
    H: "measHeight",
    "Str Ln": "starLength",
    "Lr Half": "lowerHalfLength",
    Ratio: "ratio",
    Milky: "milky",
    Images: "images",
    "Video Link_1": "video",
    Measurement: "measurement",
    Comments: "comments",
    Type: "growthType",
    Shade : "bgm"
  };

  for (const [excelColumn, value] of Object.entries(normalizedRow)) {
    if (excelColumn === "Sr.No") continue;
    const mappedField = fieldMapping[excelColumn];
    if (!mappedField) continue;

    let processedValue: any = value;

    switch (mappedField) {
      case "growthType":
        processedValue = getEnumValue(
          value,
          GrowthType,
          "Growth Type",
          validationErrors
        );
        break;

      case "comments":
        processedValue = String(value).trim();
        break;

      case "shape":
        processedValue = getEnumValue(
          normalizeValue(value, shapeMap),
          DiamondShape,
          "Shape",
          validationErrors
        );
        break;

      case "color": {
        const rawColor = String(value).trim();
        const upperColor = rawColor.toUpperCase();
        const whiteColors = Object.values(DiamondColor) as string[];

        if (whiteColors.includes(upperColor)) {
          data.colorType = DiamondColorType.WHITE;
          data.whiteColor = upperColor;
          processedValue = undefined;
          break;
        }

        data.colorType = DiamondColorType.FANCY;

        // Fancy color parser using constants
        const abbrevMatch = rawColor.match(/^([A-Z]{1,4})\s*(.*)$/);
        if (abbrevMatch) {
          const abbrev = abbrevMatch[1];
          const letters = abbrev.split("");

          data.fancyIntensity = undefined;
          data.fancyPrimaryColor = undefined;
          data.fancySecondaryColor = undefined;

          const intensityLetters: Record<string, string> = {};
          Object.values(FancyIntensity).forEach(
            (v) => (intensityLetters[v[0].toUpperCase()] = v)
          );

          const primaryLetters: Record<string, string> = {};
          Object.values(FANCY_PRIMARY_COLORS).forEach(
            (v) => (primaryLetters[v[0].toUpperCase()] = v)
          );

          const secondaryLetters: Record<string, string> = {};
          Object.values(FANCY_SECONDARY_COLORS).forEach(
            (v) => (secondaryLetters[v[0].toUpperCase()] = v)
          );

          letters.forEach((l) => {
            if (!data.fancyIntensity && intensityLetters[l]) data.fancyIntensity = intensityLetters[l];
            else if (!data.fancyPrimaryColor && primaryLetters[l]) data.fancyPrimaryColor = primaryLetters[l];
            else if (!data.fancySecondaryColor && secondaryLetters[l]) data.fancySecondaryColor = secondaryLetters[l];
          });
        }

        // fallback text parsing
        const lowerColor = rawColor.toLowerCase();
        const words = lowerColor.split(/\s+/);

        const intensityMatch = (Object.values(FancyIntensity) as string[]).find(
          (i) => lowerColor.includes(i.toLowerCase())
        );
        if (intensityMatch) data.fancyIntensity = intensityMatch;

        const primaryMatch = (Object.values(FANCY_PRIMARY_COLORS) as string[]).find(
          (color) => words.includes(color.toLowerCase())
        );
        if (primaryMatch) data.fancyPrimaryColor = primaryMatch;

        const secondaryMatch = (Object.values(FANCY_SECONDARY_COLORS) as string[]).find(
          (color) => words.includes(color.toLowerCase()) && color !== primaryMatch
        );
        if (secondaryMatch) data.fancySecondaryColor = secondaryMatch;

        processedValue = undefined;
        break;
      }

      /* 🔥 FIX HERE */
      case "clarity":
        processedValue = getEnumValue(
          String(value).replace(/\s+/g, ""), // ✅ VVS 2 → VVS2
          DiamondClarity,
          "Clarity",
          validationErrors
        );
        break;

      case "cut":
      case "polish":
      case "symmetry":
        processedValue = getEnumValue(
          normalizeValue(value, gradeMap),
          DiamondGrade,
          mappedField,
          validationErrors
        );
        break;

      case "fluorIntensity":
        processedValue = getEnumValue(
          normalizeValue(value, fluorescenceMap),
          Fluorescence,
          "Fluorescence",
          validationErrors
        );
        break;

      case "fluorColor":
        processedValue = getEnumValue(
          value,
          Fluorescence_Color,
          "Fluor Color",
          validationErrors
        );
        break;

      case "availabilityStatus":
        processedValue = getEnumValue(
          value,
          AvailabilityStatus,
          "Status",
          validationErrors
        );
        break;

      case "keyToSymbol":
        processedValue = String(value)
          .split(/[,;/]/)
          .map((s) =>
            getEnumValue(s.trim(), KeyToSymbol, "Key To Symbol", validationErrors)
          )
          .filter(Boolean);
        break;

      case "girdleCondition":
        processedValue = getEnumValue(
          value,
          GIRDLE_CONDITION,
          "Girdle Condition",
          validationErrors
        );
        break;

      case "culet":
        processedValue = getEnumValue(
          normalizeValue(value, culetMap),
          CULET_OPTIONS,
          "Culet",
          validationErrors
        );
        break;

      case "cert":
        if (typeof value === "object" && value.label && value.url) {
          data.lab = getEnumValue(value.label, DiamondLab, "Lab", validationErrors);
          data.certificateUrl = value.url;
        } else if (value) {
          const certValue = String(value).toUpperCase().trim();

          if (certValue === "NO-CERT" || certValue === "NC") {
            data.lab = "NO-CERT";
            data.certificateUrl = null;
          } else {
            data.lab = getEnumValue(certValue, DiamondLab, "Lab", validationErrors);
          }
        }
        processedValue = undefined;
        break;
      case "images":
        if (Array.isArray(value)) {
          processedValue = value
            .map((v) => String(v).trim())
            .filter(Boolean);
        } else if (typeof value === "string") {
          processedValue = value
            .split(/[,|;]/)
            .map((v) => v.trim())
            .filter(Boolean);
        } else {
          processedValue = [];
        }
        break;
      case "certificateNumber":
        if (value && String(value).trim() !== "") {
          data.certificateNumber = String(value).trim();
        } else {
          const now = new Date();
          const yyyy = now.getFullYear();
          const mm = String(now.getMonth() + 1).padStart(2, "0");
          const dd = String(now.getDate()).padStart(2, "0");
          const random = Math.floor(1000 + Math.random() * 9000);
          data.certificateNumber = `NC-${yyyy}${mm}${dd}-${random}`;
        }
        processedValue = undefined;
        break;

      case "discount":
        processedValue = normalizeDiscount(value);
        break;

      case "video":
        processedValue =
          typeof value === "object" && value.url
            ? value
            : { label: String(value).trim(), url: String(value).trim() };
        break;

      case "measurement":
        processedValue = parseMeasurement(String(value));
        break;
      
      case "bgm":
        const bgmVal = String(value).toUpperCase().replace(/\s+/g, "");

        if (bgmVal.includes("NO")) {
          processedValue = "NO";
        } else if (bgmVal.includes("BGM")) {
          processedValue = "YES";
        } else {
          processedValue = "NO";
        }
        break;
      case "milky":
        const milkyVal = String(value).toUpperCase().replace(/\s+/g, "");

        if (milkyVal.includes("NO")) {
          processedValue = "NO";
        } else {
          processedValue = "YES";
        }
        break;
      case "eyeClean":
        const eyeVal = String(value).toUpperCase().trim();
        processedValue = eyeVal === "YES" ? "YES" : "NO";
        break;

      default:
        processedValue =
          isNaN(Number(value)) ? String(value).trim() : Number(value);
    }

    if (processedValue !== undefined) data[mappedField] = processedValue;
  }

  if (!data.totalPrice) data.totalPrice = 0;

  if (growthType === "Natural") {
    data.growthType = "Natural";
  }

  if (growthType === "Lab Grown") {
    if (!data.growthType) {
      validationErrors.push("Missing Growth Type (CVD/HPHT) for Lab Grown diamond");
    }
  }

  if (!data.pricePerCt) data.pricePerCt = 0;
  if (!data.availabilityStatus)
    data.availabilityStatus = AvailabilityStatus.AVAILABLE;

  const cert = data.certificateNumber?.trim();
  const lab = data.lab?.toUpperCase();

  if (
    !data.certificateUrl &&
    cert &&
    lab &&
    lab !== "NO-CERT" &&
    lab !== "NC" &&
    !cert.startsWith("NC-") &&
    certificateUrlMap[lab]
  ) {
    data.certificateUrl = `${certificateUrlMap[lab]}${cert}`;
  } else {
    if (lab === "NO-CERT" || lab === "NC") {
      data.certificateUrl = null;
    }
  }

  return {
    data,
    additionalData,
    isValid: validationErrors.length === 0,
    validationErrors,
  };
};