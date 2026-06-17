import shape1 from "./shape1.png";
import shape2 from "./shape2.png";
import shape3 from "./shape3.png";
import shape4 from "./shape4.png";
import shape5 from "./shape5.png";
import shape6 from "./shape6.png";
import shape7 from "./shape7.png";
import shape8 from "./shape8.png";
import shape9 from "./shape9.png";
import shape10 from "./shape10.png";
import shape12 from "./shape12.png";
import shape13 from "./shape13.png";
import shape14 from "./shape14.png";
import shape15 from "./shape15.png";
import shape16 from "./shape16.png";

export const shapeImageMap: Record<string, string> = {
  "Round": shape1,
  "Cushion": shape2,
  "Emerald": shape3,
  "Sq. Emerald": shape4,
  "Princess": shape5,
  "Oval": shape6,
  "Pear": shape7,
  "Radiant": shape8,
  "Heart": shape9,
  "Trilliant": shape10,
  "Triangle Step": shape12,
  "Marquise": shape14,
  "Asscher": shape15,
  "Sq. Radiant": shape16,
  "Baguette": shape3,
  "Brilliant": shape1,
  "Triangle": shape12,
  "Kite": shape13,
  "Hexagonal": shape14,
  "Pentagonal": shape16,
  "Rose": shape1,
  "Shield": shape14,
  "Trillion": shape16,
  "Other": shape1,
  // Abbreviations for backend values
  "R": shape1,         // Round
  "C": shape2,         // Cushion
  "E": shape3,         // Emerald
  "SE": shape4,        // Sq. Emerald
  "P": shape5,         // Princess
  "O": shape6,         // Oval
  "PE": shape7,        // Pear
  "RA": shape8,        // Radiant
  "H": shape9,         // Heart
  "T": shape10,        // Trilliant
  "M": shape14,        // Marquise
  "A": shape15,        // Asscher
  "SR": shape16,       // Sq. Radiant
  "B": shape3          // Baguette (using emerald-like)
};

/**
 * Normalizes shape string to match keys in shapeImageMap
 */
export const getShapeImage = (shapeName: string): string => {
  if (!shapeName) return shape1;
  
  // Try exact match
  if (shapeImageMap[shapeName]) return shapeImageMap[shapeName];
  
  // Try case-insensitive match
  const normalized = shapeName.charAt(0).toUpperCase() + shapeName.slice(1).toLowerCase();
  if (shapeImageMap[normalized]) return shapeImageMap[normalized];
  
  // Try matching common variations or fallbacks
  const lower = shapeName.toLowerCase();
  if (lower.includes("round")) return shape1;
  if (lower.includes("cushion")) return shape2;
  if (lower.includes("emerald")) return shape3;
  if (lower.includes("oval")) return shape6;
  if (lower.includes("pear")) return shape7;
  if (lower.includes("heart")) return shape9;
  
  return shape1; // Default fallback
};
