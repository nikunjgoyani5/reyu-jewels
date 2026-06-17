// ─── Types ────────────────────────────────────────────────────────────────────

export type StockStatus = "Available" | "On-Hold" | "Sold" | "On-Memo";
export const ALL_STATUSES: StockStatus[] = ["Available", "On-Hold",  "On-Memo", "Sold"];

export interface StockItem {
  id: string;
  stoneId: string;
  shape: string;
  carat: string;
  color: string;
  clarity: string;
  pricePerCt: number;
  status: StockStatus;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

// export const mockStockData: StockItem[] = [
//   { id: "1", stoneId: "DIA-10021", shape: "Round Brilliant", carat: "1.24", color: "D", clarity: "IF", pricePerCt: 12450, status: "Available" },
//   { id: "2", stoneId: "DIA-10021", shape: "Round Brilliant", carat: "1.24", color: "D", clarity: "IF", pricePerCt: 12450, status: "On-Hold" },
//   { id: "3", stoneId: "DIA-10021", shape: "Round Brilliant", carat: "1.24", color: "D", clarity: "IF", pricePerCt: 12450, status: "Available" },
//   { id: "4", stoneId: "DIA-10021", shape: "Round Brilliant", carat: "1.24", color: "D", clarity: "IF", pricePerCt: 12450, status: "On-Hold" },
//   { id: "5", stoneId: "DIA-10021", shape: "Round Brilliant", carat: "1.24", color: "D", clarity: "IF", pricePerCt: 12450, status: "Sold" },
//   { id: "6", stoneId: "DIA-10021", shape: "Round Brilliant", carat: "1.24", color: "D", clarity: "IF", pricePerCt: 12450, status: "On-Hold" },
// ];
