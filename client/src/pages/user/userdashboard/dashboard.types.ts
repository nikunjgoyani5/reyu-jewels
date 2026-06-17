export interface StatCard {
  label: string;
  count: number;
}

export interface SavedSearchFilters {
  shape?: string[];
  color?: string[];
  fancyColor?: string[];
  fancySecondaryColor?: string[];
  fancyIntensity?: string[];
  overtone?: string[];
  clarity?: string[];
  cut?: string[];
  polish?: string[];
  symmetry?: string[];
  fluorescenceIntensity?: string[];
  fluorescenceColor?: string[];
  lab?: string[];
  growthType?: string[];
  treat?: string[];
  caratMin?: number;
  caratMax?: number;
  priceMin?: number;
  priceMax?: number;
  location?: string[];
  girdleCondition?: string[];
  culet?: string[];
  eyeClean?: string;
  milky?: string;
  shade?: string[];
  blackInclusion?: string[];
  [key: string]: any;
}

export interface SavedSearch {
  id: string;
  name: string;
  filters: SavedSearchFilters;
  createdAt: string;
}

export interface CartDiamond {
  id: string;
  shape: string;
  carat: number;
  clarity: string;
}

export interface CartSummary {
  totalItems: number;
  totalValue: number;
  previewItems: CartDiamond[];
}

export interface Inquiry {
  id: string;
  inquiryId: string;
  stones: number;
  totalAmount: number;
  date: string;
  pendingCount?: number;
  rejectedCount?: number;
  orderedCount?: number;
}

export interface Order {
  id: string;
  orderId: string;
  status?: string;
  stones: number;
  qty: number;
  amount: number;
  date: string;
  supplierInformation: {
    fullName:string
  }
}

export interface DashboardData {
  statCards: StatCard[];
  savedSearches: SavedSearch[];
  cartSummary: CartSummary;
  recentInquiries: Inquiry[];
  recentOrders: Order[];
}
