import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { actionChannel } from "redux-saga/effects";


export interface OrderState {
    loading: boolean;
    success: boolean;
    error: string | null;
    orders: any[];
    totalOrders: number;
    totalPages: number;
    currentPage: number;
    limit: number;
    // Order Details
    selectedOrder: any | null;
    detailsLoading: boolean;
    stats: {
        totalOrders: number;
        totalRevenue: number;
        totalDiamonds: number;
        disputedCount: number;
        confirmedCount: number;
        cancelledCount: number;
    } | null;
}

const initialState: OrderState = {
    loading: false,
    success: false,
    error: null,
    orders: [],
    totalOrders: 0,
    totalPages: 0,
    currentPage: 1,
    limit: 10,
    selectedOrder: null,
    detailsLoading: false,
    stats: null,
};

const orderSlice = createSlice({
    name: "order",
    initialState,
    reducers: {
        placeOrderRequest: (
            state,
            _action: PayloadAction<{ inquiryId: string; items: { diamondId: string; quantity: number }[] }>
        ) => {
            state.loading = true;
            state.success = false;
            state.error = null;
        },
        placeOrderSuccess: (state) => {
            state.loading = false;
            state.success = true;
        },
        placeOrderFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },

        // Fetch Orders
        fetchOrdersRequest: (state, _action: PayloadAction<{ page: number; limit: number; filters?: any }>) => {
            state.loading = true;
            state.error = null;
        },
        fetchOrdersSuccess: (state, action: PayloadAction<{ orders: any[]; totalOrders: number; totalPages: number; currentPage: number; stats: any }>) => {
            state.loading = false;
            state.orders = action.payload.orders;
            state.totalOrders = action.payload.totalOrders;
            state.totalPages = action.payload.totalPages;
            state.currentPage = action.payload.currentPage;
            state.stats = action.payload.stats;
        },
        fetchOrdersFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },

        // Invoice Management
        uploadInvoiceRequest: (state, _action: PayloadAction<{ orderId: string; file: File }>) => {
            state.loading = true;
            state.error = null;
        },
        uploadInvoiceSuccess: (state, action: PayloadAction<any>) => {
            state.loading = false;
            state.success = true;
            const updatedOrder = action.payload;
            const index = state.orders.findIndex(o => o._id === updatedOrder._id);
            if (index !== -1) {
                state.orders[index].invoiceFile = updatedOrder.invoiceFile;
            }
        },
        uploadInvoiceFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },

        updateInvoiceRequest: (state, _action: PayloadAction<{ orderId: string; file: File }>) => {
            state.loading = true;
            state.error = null;
        },
        updateInvoiceSuccess: (state, action: PayloadAction<any>) => {
            state.loading = false;
            state.success = true;
            const updatedOrder = action.payload;
            const index = state.orders.findIndex(o => o._id === updatedOrder._id);
            if (index !== -1) {
                state.orders[index].invoiceFile = updatedOrder.invoiceFile;
            }
        },
        updateInvoiceFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },

        resetOrderState: (state) => {
            state.loading = false;
            state.success = false;
            state.error = null;
        },
        // Update Order Status (Overall)
        updateOrderStatusRequest: (state, _action: PayloadAction<{ orderId: string; status: string }>) => {
            state.loading = true;
            state.error = null;
        },
        updateOrderStatusSuccess: (state, action: PayloadAction<any>) => {
            state.loading = false;
            state.success = true;
            if (state.selectedOrder && state.selectedOrder._id === action.payload._id) {
                state.selectedOrder.status = action.payload.status;
            }
            const index = state.orders.findIndex(o => o._id === action.payload._id);
            if (index !== -1) {
                state.orders[index].status = action.payload.status;
            }
        },
        updateOrderStatusFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },
        // ── Order Details ──────────────────────────────────────────────
        fetchOrderDetailsRequest: (state, _action: PayloadAction<string>) => {
            state.detailsLoading = true;
            state.error = null;
            state.selectedOrder = null;
        },
        fetchOrderDetailsSuccess: (state, action: PayloadAction<any>) => {
            state.detailsLoading = false;
            state.selectedOrder = action.payload;
        },
        fetchOrderDetailsFailure: (state, action: PayloadAction<string>) => {
            state.detailsLoading = false;
            state.error = action.payload;
        },
        clearSelectedOrder: (state) => {
            state.selectedOrder = null;
            state.detailsLoading = false;
        },
    },
    extraReducers: (builder) => {
        // Listen to updateDiamondStatusRequest from diamond slice for optimistic update
        builder.addCase("diamond/updateDiamondStatusRequest", (state, action: any) => {
            const { id, status } = action.payload;
            
            const updateItems = (items: any[]) => items?.map((item: any) => {
                const diamond = item.diamond || item.diamondId || {};
                const diamondId = diamond._id || diamond.id || item.diamondId;
                
                if (diamondId === id || item._id === id || item.id === id) {
                    const updatedItem = { ...item };
                    if (updatedItem.diamond?.data?.mappedData?.data) {
                        updatedItem.diamond.data.mappedData.data.availabilityStatus = status;
                    } else if (updatedItem.diamond?.data) {
                        updatedItem.diamond.data.availabilityStatus = status;
                    } else if (updatedItem.diamond) {
                        updatedItem.diamond.availabilityStatus = status;
                    }
                    
                    updatedItem.status = status;
                    updatedItem.availabilityStatus = status;
                    
                    return updatedItem;
                }
                return item;
            });

            state.orders = state.orders.map((order: any) => ({
                ...order,
                items: updateItems(order.items)
            }));

            if (state.selectedOrder) {
                state.selectedOrder = {
                    ...state.selectedOrder,
                    items: updateItems(state.selectedOrder.items)
                };
            }
        });
    },
});

export const {
    placeOrderRequest,
    placeOrderSuccess,
    placeOrderFailure,
    fetchOrdersRequest,
    fetchOrdersSuccess,
    fetchOrdersFailure,
    uploadInvoiceRequest,
    uploadInvoiceSuccess,
    uploadInvoiceFailure,
    updateInvoiceRequest,
    updateInvoiceSuccess,
    updateInvoiceFailure,
    resetOrderState,
    fetchOrderDetailsRequest,
    fetchOrderDetailsSuccess,
    fetchOrderDetailsFailure,
    clearSelectedOrder,
    updateOrderStatusRequest,
    updateOrderStatusSuccess,
    updateOrderStatusFailure,
} = orderSlice.actions;

export default orderSlice.reducer;

