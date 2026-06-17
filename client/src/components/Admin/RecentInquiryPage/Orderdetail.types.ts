import type { InquiryStatus } from "./recentInquiry.types";

export interface RawDiamondData {
  growthType?: string;
  stoneId?: string;
  availabilityStatus?: string;
  lab?: string;
  certificateNumber?: string;
  shape?: string;
  carat?: number;
  color?: string;
  clarity?: string;
  cut?: string;
  polish?: string;
  symmetry?: string;
  pricePerCt?: number;
  totalPrice?: number;
  location?: string;
  images?: string[];
  measurement?: unknown;
  status?: string;
  whiteColor?: string;
  cutGrade?: string;
  image?: string;
  _id?: string;
  [key: string]: unknown;
}

export interface RawProfile {
  fullName?: string;
  companyName?: string;
  email?: string;
  contactNo?: string;
  country?: string;
  [key: string]: unknown;
}

export interface RawDiamond {
  _id?: string;
  data?: {
    mappedData?: {
      data?: RawDiamondData;
      [key: string]: unknown;
    };
    [key: string]: unknown;
  };
  images?: string[];
  [key: string]: unknown;
}

export interface RawOrderItem {
  _id?: string;
  diamond?: RawDiamond;
  diamondId?: RawDiamond;
  quantity?: number;
  finalPrice?: number;
  pricePerCarat?: number;
  [key: string]: unknown;
}

export interface RawOrder {
  _id?: string;
  id?: string;
  orderId?: string;
  inquiryId?: string;
  message?: string;
  customerName?: string;
  companyName?: string;
  inquiry?: {
    message?: string;
    [key: string]: unknown;
  };
  clientId?: {
    profileId?: RawProfile;
    officeAddress?: string;
    country?: string;
    contactNo?: string;
    [key: string]: unknown;
  };
  client?: {
    profileId?: RawProfile;
    officeAddress?: string;
    country?: string;
    [key: string]: unknown;
  };
  customerInfo?: {
    fullName?: string;
    companyName?: string;
    email?: string;
    phone?: string;
    country?: string;
    [key: string]: unknown;
  };
  items?: RawOrderItem[];
  totalAmount?: number;
  orderDate?: string;
  inquiryDate?: string;
  createdAt?: string;
  updatedAt?: string;
  soldAt?: string;
  issue?: {
    message?: string;
    raisedAt?: string;
    isResolved?: boolean;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

// ─── Order Item (diamond line item inside an order) ───────────────────────────

export interface OrderLineItem {
  finalPrice: number;
  id: string;           // Diamond ID
  itemId: string;       // Item ID in inquiry
  image: string;           // URL or placeholder
  title: string;
  grading: string;         // e.g. "Ideal,Ideal/Ideal"
  lastRefreshed: string;   // e.g. "February 4, 2026 at 02:53 PM"
  status: "Pending" | "Rejected" | string; // Inquiry item status
  diamondStatus: InquiryStatus; // Diamond availability status
  stockId: string;         // e.g. stoneId from diamond data
  price: number;
  pricePerCt: number;
  carat: number;
  certificateNumber: string;
  lab: string;
  location: string;
  quantity: number;
  growthType?: string;
}

// ─── Full order detail ────────────────────────────────────────────────────────

export interface OrderDetail {
  id: string;
  orderId: string;           // display-friendly order id
  inquiryId: string;         // backend inquiry id
  orderNumber: string;       // e.g. short id for header
  items: OrderLineItem[];
  message: string;
  customerName: string;
  companyName: string;
  contactAddress: string;
  contactEmail: string;
  contactPhone: string;
  contactCountry: string;
  totalAmount: number;
  orderDate: string;
  createdAt: string;
  status: string;            // Overall inquiry status
  issue?: {
    message: string;
    raisedAt: string;
    isResolved: boolean;
  };
}

// ─── Status mapper ───────────────────────────────────────────────────────────

function mapAvailabilityToStatus(availabilityStatus: string): InquiryStatus {
  const map: Record<string, InquiryStatus> = {
    "Available": "Available",
    "Sold": "Sold",
    "On-Hold": "On-Hold",
    "On-Memo": "On-Memo",
    "On Hold": "On-Hold",
    "On Memo": "On-Memo",
  };
  return map[availabilityStatus] || "Available";
}

// ─── Format date ─────────────────────────────────────────────────────────────

export function formatDate(dateStr?: string): string {
  if (!dateStr) return "-";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "-";
  }
}

// ─── Mapper: raw API inquiry → OrderDetail ───────────────────────────────────

export function mapInquiryToOrderDetail(inquiry: RawOrder): OrderDetail {
  const profile = inquiry.clientId?.profileId || inquiry.customerInfo || {};
  const rawItems = (inquiry.items || []) as any[];

  const items: OrderLineItem[] = rawItems.map((item: any) => {
    const diamond = (item.diamondId || {}) as RawDiamond;
    const d = (diamond.data?.mappedData?.data || diamond.data || diamond) as RawDiamondData;
    const diamondId = (diamond._id || item._id || "").toString();

    const shape = (item.shape || d.shape || "").toString();
    const carat = typeof item.carat === "number" ? item.carat : Number(d.carat) || 0;
    const color = (d.whiteColor || d.fancyPrimaryColor || d.color || "").toString();
    const clarity = (item.clarity || d.clarity || "").toString();
    const title = `${shape} ${carat}ct ${color} ${clarity}`.trim();

    const cut = (d.cut || "-").toString();
    const polish = (d.polish || "-").toString();
    const symmetry = (d.symmetry || "-").toString();
    const grading = `${cut}, ${polish} / ${symmetry}`;

    const image = (item.image || d.images?.[0] || "").toString();
    const diamondStatus = mapAvailabilityToStatus(typeof d.availabilityStatus === "string" ? d.availabilityStatus : "");
    const itemStatus = (item.status || "Pending").toString();

    return {
      id: diamondId,
      itemId: (item._id || "").toString(),
      image,
      title,
      grading,
      lastRefreshed: formatDate(inquiry.updatedAt || inquiry.createdAt || inquiry.inquiryDate),
      status: itemStatus,
      diamondStatus,
      stockId: (item.stoneId || d.stoneId || "-").toString(),
      price: typeof item.price === "number" ? item.price : typeof d.totalPrice === "number" ? d.totalPrice : 0,
      pricePerCt: typeof d.pricePerCt === "number" ? d.pricePerCt : 0,
      carat,
      certificateNumber: (item.certificateNumber || d.certificateNumber || "-").toString(),
      lab: (d.lab || "-").toString(),
      location: (d.location || "-").toString(),
      quantity: Number(item.quantity) || 1,
      growthType: (d.growthType || "-").toString(),
      finalPrice: typeof item.finalPrice === "number" ? item.finalPrice : typeof item.price === "number" ? item.price : typeof d.totalPrice === "number" ? d.totalPrice : 0,
    };
  });

  const id = (inquiry._id || inquiry.id || inquiry.orderId || "").toString();
  const shortId = id.slice(-6).toUpperCase();
  const inquiryIdText = inquiry.inquiryId || `#${shortId}`;

  return {
    id,
    orderId: (inquiry.orderId || id).toString(),
    inquiryId: (inquiry.inquiryId || id).toString(),
    orderNumber: inquiryIdText,
    items,
    message: (inquiry.message || "").toString(),
    customerName: (inquiry.customerName || profile.fullName || "-").toString(),
    companyName: (inquiry.companyName || profile.companyName || "-").toString(),
    contactAddress: (inquiry.clientId?.officeAddress || "-").toString(),
    contactEmail: (profile.email || "-").toString(),
    contactPhone: ((profile as any).phone || profile.contactNo || "-").toString(),
    contactCountry: (profile.country || "-").toString(),
    totalAmount: Number(inquiry.totalAmount) || 0,
    orderDate: (inquiry.orderDate || inquiry.inquiryDate || inquiry.createdAt || "").toString(),
    createdAt: (inquiry.createdAt || inquiry.inquiryDate || "").toString(),
    status: (inquiry.status || "Pending").toString(),
  };
}

export function mapOrderToOrderDetail(order: RawOrder): OrderDetail {
  const profile = order.client?.profileId || {};
  
  // Handle items as array or object
  const rawItems = (Array.isArray(order.items) ? order.items : (order.items ? [order.items] : [])) as any[];
  
  const items: OrderLineItem[] = rawItems.map((item: any) => {
    const diamond = (item.diamond || {}) as RawDiamond;
    const d = (diamond.data?.mappedData?.data || diamond.data || diamond) as RawDiamondData;

    const shape = (d.shape || "").toString();
    const carat = Number(d.carat) || 0;
    const color = (d.whiteColor || d.fancyPrimaryColor || d.color || "").toString();
    const clarity = (d.clarity || "").toString();
    const title = `${shape} ${carat}ct ${color} ${clarity}`.trim();

    const cut = (d.cut || d.cutGrade || "").toString();
    const polish = (d.polish || "").toString();
    const symmetry = (d.symmetry || "").toString();
    
    let grading = "";
    if (cut) grading += cut;
    if (polish) grading += (grading ? `, ${polish}` : polish);
    if (symmetry) grading += (grading ? ` / ${symmetry}` : symmetry);
    if (!grading) grading = "-";

    const image = (d.images?.[0] || d.image || "").toString();
    const diamondStatus = mapAvailabilityToStatus(typeof d.availabilityStatus === "string" ? d.availabilityStatus : typeof d.status === "string" ? d.status : "");
    const orderItemDiamondId = (item.diamond || item.diamondId || {})._id || (item.diamond || item.diamondId || {}).id;
    
    // Find matching item in nested inquiry to get status
    const inquiryItems = (order.inquiry as any)?.items || [];
    const inquiryMatch = inquiryItems.find((i: any) => 
      (i.diamondId === orderItemDiamondId || (i.diamondId as any)?._id === orderItemDiamondId)
    );
    
    const itemStatus = (item.status || inquiryMatch?.status || "Pending").toString();

    return {
      id: (item._id || d._id || "").toString(),
      itemId: (item._id || "").toString(),
      image,
      title,
      grading,
      lastRefreshed: formatDate(order.updatedAt || order.createdAt),
      status: itemStatus,
      diamondStatus,
      stockId: (d.stoneId || "-").toString(),
      price: typeof item.finalPrice === "number" ? item.finalPrice : Number(order.totalAmount) || 0,
      pricePerCt: typeof item.pricePerCarat === "number" ? item.pricePerCarat : Number(d.pricePerCt) || 0,
      carat,
      certificateNumber: (d.certificateNumber || "-").toString(),
      lab: (d.lab || "-").toString(),
      location: (d.location || "-").toString(),
      quantity: Number(item.quantity) || 1,
      growthType: (d.growthType || "-").toString(),
      finalPrice: typeof item.finalPrice === "number" ? item.finalPrice : 0,
    };
  });

  const id = (order._id || "").toString();
  const shortId = id.slice(-6).toUpperCase();
  const orderNumber = order.orderId || `#${shortId}`;

  return {
    id,
    orderId: id,
    inquiryId: (order.inquiryId || "").toString(),
    orderNumber: orderNumber,
    items,
    message: (order.message || order.inquiry?.message || "").toString(),
    customerName: (profile.fullName || "-").toString(),
    companyName: (profile.companyName || "-").toString(),
    contactAddress: (order.client?.officeAddress || "-").toString(),
    contactEmail: (profile.email || "-").toString(),
    contactPhone: (profile.contactNo || "-").toString(),
    contactCountry: (profile.country || "-").toString(),
    totalAmount: Number(order.totalAmount) || 0,
    orderDate: (order.soldAt || order.createdAt || "").toString(),
    createdAt: (order.createdAt || "").toString(),
    status: (order.status || "Pending").toString(),
    issue: order.issue ? {
      message: (order.issue.message || "").toString(),
      raisedAt: (order.issue.raisedAt || "").toString(),
      isResolved: !!order.issue.isResolved,
    } : undefined,
  };
}

