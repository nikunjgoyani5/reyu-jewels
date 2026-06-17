import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface DiamondData {
  stoneId: string;
  shape: string;
  carat: number;
  color?: string;
  whiteColor?: string;
  clarity: string;
  totalPrice: number;
  growthType?: string;
  lab?: string;
  certificateUrl?: string | null;
  video?: {
    label: string;
    url: string;
  };
  measurement?: {
    length?: {
      min?: number;
      max?: number;
    } | number;
    width?: number;
  };
  measLength?: number;
  measWidth?: number;
  measHeight?: number;
  measurements?: string;
  ratio?: number;
  depth?: number;
  table?: number;
  polish?: string;
  symmetry?: string;
  fluorIntensity?: string;
  discount?: number;
  pricePerCt?: number;
  milky?: string;
  availabilityStatus?: string;
  location?: string;
  girdlePercentage?: number;
  girdle?: string;
  girdleCondition?: string;
  culet?: string;
  keyToSymbol?: string[];
  certificateNumber?: number | string;
  inscription?: string;
}

export interface OrderItem {
  diamond: {
    _id: string;
    data: DiamondData;
    carat?: number; // Some responses might have it flat
    stoneId?: string;
  };
  stoneId?: string;
  quantity: number;
  pricePerCarat: number;
  finalPrice: number;
  _id: string;
}

export interface Order {
  _id: string;
  items: OrderItem[];
  totalAmount: number;
  client: {
    _id: string;
    profileId: {
      _id: string;
      fullName: string;
      email: string;
    };
  };
  customerInfo?: {
    fullName: string;
    email: string;
  };
  supplierInformation?: {
    fullName: string;
  };
  supplier?: string;
  inquiry: any;
  soldAt: string;
  createdAt: string;
  updatedAt: string;
  orderId: string;
  status?: string;
  invoiceFile?: string;
  issue?: {
    isResolved: boolean;
    message?: string;
  };
  __v: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface OrderHistoryState {
  loading: boolean;
  orders: Order[];
  pagination: Pagination | null;
  selectedOrder: Order | null;
  error: string | null;
  issueLoading: boolean;
  issueSuccess: boolean;
}

const initialState: OrderHistoryState = {
  loading: false,
  orders: [],
  pagination: null,
  selectedOrder: null,
  error: null,
  issueLoading: false,
  issueSuccess: false,
};

const orderHistorySlice = createSlice({
  name: "orderHistory",
  initialState,
  reducers: {
    fetchOrdersRequest: (state, _action: PayloadAction<{ page?: number; limit?: number } | undefined>) => {
      state.loading = true;
      state.error = null;
    },
    fetchOrdersSuccess: (state, action: PayloadAction<{ orders: Order[]; pagination: Pagination }>) => {
      state.loading = false;
      state.orders = action.payload.orders;
      state.pagination = action.payload.pagination;
    },
    fetchOrdersFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    fetchOrderDetailsRequest: (state, _action: PayloadAction<string>) => {
      state.loading = true;
      state.error = null;
    },
    fetchOrderDetailsSuccess: (state, action: PayloadAction<Order>) => {
      state.loading = false;
      state.selectedOrder = action.payload;
    },
    fetchOrderDetailsFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    resetOrderHistoryState: (state) => {
      state.loading = false;
      state.orders = [];
      state.pagination = null;
      state.selectedOrder = null;
      state.error = null;
      state.issueLoading = false;
      state.issueSuccess = false;
    },
    raiseIssueRequest: (state, _action: PayloadAction<{ orderId: string; message: string }>) => {
      state.issueLoading = true;
      state.issueSuccess = false;
      state.error = null;
    },
    raiseIssueSuccess: (state, action: PayloadAction<any>) => {
      state.issueLoading = false;
      state.issueSuccess = true;
      if (state.selectedOrder && state.selectedOrder._id === action.payload._id) {
        state.selectedOrder.issue = action.payload.issue;
      }
      const index = state.orders.findIndex(o => o._id === action.payload._id);
      if (index !== -1) {
        state.orders[index].issue = action.payload.issue;
      }
    },
    raiseIssueFailure: (state, action: PayloadAction<string>) => {
      state.issueLoading = false;
      state.error = action.payload;
    },
  },
});

export const {
  fetchOrdersRequest,
  fetchOrdersSuccess,
  fetchOrdersFailure,
  fetchOrderDetailsRequest,
  fetchOrderDetailsSuccess,
  fetchOrderDetailsFailure,
  resetOrderHistoryState,
  raiseIssueRequest,
  raiseIssueSuccess,
  raiseIssueFailure,
} = orderHistorySlice.actions;

export default orderHistorySlice.reducer;
