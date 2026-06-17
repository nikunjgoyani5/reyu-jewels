export interface StatCard {
  label: string;
  count: number;
}

export interface SavedSearchItem {
  id: string;
  name: string;
  filters: Record<string, any>;
  createdAt: Date;
}

export interface CartPreviewItem {
  id: string;
  shape?: string;
  carat?: number;
  color?: string;
  clarity?: string;
  price?: number;
}

export interface CartSummary {
  totalItems: number;
  totalValue: number;
  previewItems: CartPreviewItem[];
}

export interface InquiryItem {
  id: string;
  inquiryId: string;
  stones: number;
  totalAmount: number;
  status?: string;
  date: Date;
}

export interface OrderItem {
  id: string;
  orderId: string;
  stones: number;
  amount: number;
  status?: string;
  date: Date;
}

export interface UserDashboardResponse {
  statCards: StatCard[];
  savedSearches: SavedSearchItem[];
  cartSummary: CartSummary;
  recentInquiries: InquiryItem[];
  recentOrders: OrderItem[];
}