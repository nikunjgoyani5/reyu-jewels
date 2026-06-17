import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface RecentInquiryItem {
  _id: string;
  stoneId?: string;
  shape?: string;
  price?: number;
  quantity: number;
  diamondId?: {
    _id: string;
    carat?: number;
    clarity?: string;
    certificateNumber?: string;
    data: {
      stoneId: string;
      shape: string;
      carat: number;
      whiteColor: string;
      clarity: string;
      totalPrice: number;
      growthType?: string;
      availabilityStatus?: string;
      lab?: string;
      certificateNumber?: string;
      colorType?: string;
      cut?: string;
      polish?: string;
      symmetry?: string;
      fluorIntensity?: string;
      rapPrice?: number;
      discount?: number;
      pricePerCt?: number;
      location?: string;
      measurement?: {
        length?: {
          min?: number;
          max?: number;
        };
        width?: number;
      };
      ratio?: number;
      depth?: number;
      table?: number;
      measLength?: number;
      measWidth?: number;
      measHeight?: number;
      milky?: string;
      girdlePercentage?: number;
      culet?: string;
      keyToSymbol?: string[];
      inscription?: string;
      certificateUrl?: string;
      video?: {
        label: string;
        url: string;
      };
    };
  } | null;
  status?: string;
  finalPrice?: number;
}

export interface RecentInquiry {
  _id: string;
  orderId: string;
  inquiryId: string;
  inquiryDate?: string;
  totalAmount: number;
  totalDiamonds?: number;
  items: RecentInquiryItem[];
  clientId?: string;
  message?: string;
  orderDate?: string;
  createdAt: string;
  updatedAt?: string;
  customerInfo?: {
    fullName: string;
    companyName?: string;
    email: string;
    phone?: string;
    address?: string;
    country?: string;
  };
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

interface RecentInquiryState {
  loading: boolean;
  recentInquiries: RecentInquiry[];
  pagination: Pagination | null;
  selectedInquiry: RecentInquiry | null;
  error: string | null;
}

const initialState: RecentInquiryState = {
  loading: false,
  recentInquiries: [],
  pagination: null,
  selectedInquiry: null,
  error: null,
};

const recentInquirySlice = createSlice({
  name: "recentInquiry",
  initialState,
  reducers: {
    fetchRecentInquiriesRequest: (state, _action: PayloadAction<{ page?: number; limit?: number } | undefined>) => {
      state.loading = true;
      state.error = null;
    },
    fetchRecentInquiriesSuccess: (state, action: PayloadAction<{ recentInquiries: RecentInquiry[]; pagination: Pagination }>) => {
      state.loading = false;
      const recentInquiries = action.payload?.recentInquiries || [];
      state.recentInquiries = recentInquiries;
      state.pagination = action.payload?.pagination || {
        page: 1,
        limit: 10,
        total: recentInquiries.length,
        pages: 1,
        hasNext: false,
        hasPrev: false
      };
    },
    fetchRecentInquiriesFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    fetchInquiryDetailsRequest: (state, _action: PayloadAction<string>) => {
      state.loading = true;
      state.selectedInquiry = null;
      state.error = null;
    },
    fetchInquiryDetailsSuccess: (state, action: PayloadAction<RecentInquiry>) => {
      state.loading = false;
      state.selectedInquiry = action.payload;
    },
    fetchInquiryDetailsFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    resetRecentInquiryState: (state) => {
      state.loading = false;
      state.recentInquiries = [];
      state.pagination = null;
      state.selectedInquiry = null;
      state.error = null;
    },
  },
});

export const {
  fetchRecentInquiriesRequest,
  fetchRecentInquiriesSuccess,
  fetchRecentInquiriesFailure,
  fetchInquiryDetailsRequest,
  fetchInquiryDetailsSuccess,
  fetchInquiryDetailsFailure,
  resetRecentInquiryState,
} = recentInquirySlice.actions;

export default recentInquirySlice.reducer;
