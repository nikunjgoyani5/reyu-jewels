// ─── Types ────────────────────────────────────────────────────────────────────

export type InquiryStatus = "Available" | "On-Hold" | "Sold" | "On-Memo";

export interface InquiryItem {
  id: string; // mapped from _id
  _id: string;
  inquiryId: string;
  customerName: string;
  companyName: string;
  clientId: {
    profileId: { contactNo: string };
  };
  totalAmount: number;
  totalDiamonds?: number;
  orderDate?: string;
  createdAt: string;
  status: InquiryStatus;
  items: any[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

export const ALL_STATUSES: InquiryStatus[] = ["Available", "On-Hold", "Sold", "On-Memo"];
