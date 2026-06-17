import * as XLSX from "xlsx";

/**
 * Comprehensive set of known column names (lowercased) used to detect the real header row.
 * Covers all aliases and short-codes seen across GIA/IGI/vendor Excel formats.
 */
const knownColumns = new Set([
  // Core identifiers
  "stoneid", "stone id", "stone_id", "id", "sr.no.", "sr no", "no.of.pcs", "no of pcs",
  // Certificate / Lab
  "cert", "certified", "lab", "certificate", "certificate number", "cert no",
  "report number", "report no", "certno", "reportno",
  // Shape / Size
  "shape", "size", "carat", "size range", "weight",
  // Color
  "color", "colour", "col",
  // Clarity / Grades
  "clarity", "cut", "cu", "pol", "po", "polish", "sym", "syn", "symm", "symmetry",
  // Fluorescence
  "flo", "flc", "fluor", "fls", "fluorescence", "fluor color",
  // Pricing
  "price/ct", "price per ct", "disc %", "disc%", "discount",
  "amount", "net amt", "rap", "rap price", "raprate", "rate", "value",
  // Status / Type
  "status", "type", "growth type",
  // Location
  "country", "city", "location",
  // Measurements
  "depth", "table", "girdle", "girdle%", "measurement", "measurements",
  "c.a", "c.h", "p.a", "p.h", "ca", "ch", "pa", "ph",
  "l", "w", "h", "str ln", "lr half", "ratio",
  // Media
  "images", "image link", "video", "video link", "video url",
  // Other
  "milky", "shade", "comments", "r comments", "key to symbol",
  "girdle condition", "culet", "eye clean",
]);

/**
 * Rows to explicitly skip even if they contain some matching words.
 * These are summary/aggregate rows that appear before the real header.
 */
const skipRowPatterns = [
  /note:/i,
  /use filter/i,
  /selection/i,
  /^all$/i,
  /rap avg/i,
  /avg dis/i,
  /toal vl/i,
  /total vl/i,
];

const isSummaryRow = (row: any[]): boolean => {
  const nonNullCells = row.filter((c) => c !== null && c !== "");
  return nonNullCells.some((cell) =>
    skipRowPatterns.some((pattern) => pattern.test(String(cell).trim()))
  );
};

/**
 * A row qualifies as a header if it has >= 4 known column name matches
 * and is NOT a summary/aggregate row.
 */
const isHeaderRow = (row: any[]): boolean => {
  if (isSummaryRow(row)) return false;
  const matches = row.filter(
    (cell) => cell && knownColumns.has(String(cell).trim().toLowerCase())
  );
  return matches.length >= 4;
};

export const parseExcelFile = (file: string | Buffer) => {
  const workbook = Buffer.isBuffer(file)
    ? XLSX.read(file, { type: "buffer" })
    : XLSX.readFile(file);

  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];

  const rows: any[][] = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: null,
  });

  // Find the real header row — skip notes, summary rows, blank rows
  const headerRowIndex = rows.findIndex(
    (row) => row.some((c) => c !== null) && isHeaderRow(row)
  );

  if (headerRowIndex === -1) {
    throw new Error(
      "No valid header row found. Ensure the file contains columns like Shape, Size, Color, Clarity, Cert, etc."
    );
  }

  // Normalize headers
  const headers = rows[headerRowIndex].map((h) =>
    h ? h.toString().trim() : null
  );

  const dataRows = rows.slice(headerRowIndex + 1);

  const result = dataRows
    .filter((r) => r.some((c) => c !== null && c !== "")) // skip empty rows
    .filter((r) => !isSummaryRow(r))                      // skip any trailing summary rows
    .map((row) => {
      const obj: Record<string, any> = {};
      headers.forEach((header, i) => {
        if (header) obj[header] = row[i] ?? null;
      });
      return obj;
    });

  return result;
};
