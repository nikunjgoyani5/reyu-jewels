import reyu from "./reyu.webp";
import diamond1 from "./diamond1.png";
import diamond2 from "./diamond2.png";
import diamond3 from "./diamond3.png";
import diamond4 from "./diamond4.png";
import diamond5 from "./diamond5.png";
import diamond6 from "./diamond6.png";
import diamond7 from "./diamond7.png";
import diamond8 from "./diamond8.png";
import diamond9 from "./diamond9.png";
import diamond10 from "./diamond10.png";
import diamond11 from "./diamond11.png";
import diamond12 from "./diamond12.png";
import diamond13 from "./diamond13.png";
import other from "./other.png";
// import pinkSpecial from "./pink__diamond.jpg";

export const diamondColorImageMap: Record<string, string> = {
  "Yellow": diamond1,
  "Orange": diamond2,
  "Pink": diamond3,
  "Blue": diamond4,
  "Green": diamond5,
  "Brown": diamond6,
  "Red": diamond7,
  "White": diamond8,
  "Purple": diamond9,
  "Grey": diamond10,
  "Gray": diamond10,
  "Olive": diamond11,
  "Black": diamond12,
  "Other": other,
  // Mapping standard white colors
  "D": reyu,
  "E": reyu,
  "F": reyu,
  "G": reyu,
  "H": reyu,
  "I": reyu,
  "J": reyu,
  "K": reyu,
  "L": reyu,
  "M": reyu,
  // Mapping standard abbreviations for fancy colors
  "Y": diamond1,          // Yellow
  "O": diamond2,          // Orange
  "P": diamond3,          // Pink
  "B": diamond4,          // Blue
  "GRN": diamond5,        // Green
  "BR": diamond6,         // Brown
  "R": diamond7,          // Red
  "PU": diamond9,          // Purple
  "GY": diamond10,         // Grey/Gray
  "OL": diamond11,         // Olive
  "BL": diamond12,         // Black
};

/**
 * Returns a fallback diamond image based on color or shape
 */
export const getFallbackDiamondImage = (color?: string, shape?: string): string => {
  if (color) {
    const img = getColorImage(color);
    if (img !== reyu) return img;
  }
  return reyu;
};

/**
 * Returns a specific color image from the map with case-insensitive protection
 */
export const getColorImage = (colorName: string): string => {
  if (!colorName) return reyu;
  
  // Try exact match
  if (diamondColorImageMap[colorName]) return diamondColorImageMap[colorName];
  
  const lower = colorName.toLowerCase();
  
  // Partial matches for fancy colors
  if (lower.includes("yellow")) return diamond1;
  if (lower.includes("orange")) return diamond2;
  if (lower.includes("pink")) return diamond3;
  if (lower.includes("blue")) return diamond4;
  if (lower.includes("green")) return diamond5;
  if (lower.includes("brown")) return diamond6;
  if (lower.includes("red")) return diamond7;
  if (lower.includes("purple") || lower.includes("violet")) return diamond9;
  if (lower.includes("grey") || lower.includes("gray")) return diamond10;
  if (lower.includes("olive")) return diamond11;
  if (lower.includes("black")) return diamond12;
  
  if (lower.includes("white")) return diamond8;
  
  return reyu;
};
