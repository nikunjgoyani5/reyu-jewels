import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface InquiryState {
    loading: boolean;
    success: boolean;
    error: string | null;
    inquiries: any[];
    totalInquiries: number;
    currentPage: number;
    totalPages: number;
    limit: number;
    // Place Inquiry
    placeLoading: boolean;
    placeSuccess: boolean;
    // Inquiry Details
    selectedInquiry: any | null;
    detailsLoading: boolean;
}

const initialState: InquiryState = {
    loading: false,
    success: false,
    error: null,
    inquiries: [],
    totalInquiries: 0,
    currentPage: 1,
    totalPages: 1,
    limit: 10,
    placeLoading: false,
    placeSuccess: false,
    selectedInquiry: null,
    detailsLoading: false,
};

const inquirySlice = createSlice({
    name: "inquiry",
    initialState,
    reducers: {
        fetchInquiriesRequest: (state, action: PayloadAction<{ page: number; limit: number; filters?: any }>) => {
            state.loading = true;
            state.success = false;
            state.error = null;
            state.limit = action.payload.limit;
        },
        fetchInquiriesSuccess: (state, action: PayloadAction<{
            data: any[];
            totalInquiries?: number;
            currentPage?: number;
            totalPages?: number;
        }>) => {
            state.loading = false;
            state.success = true;
            state.inquiries = action.payload.data;
            state.totalInquiries = action.payload.totalInquiries || action.payload.data.length;
            state.currentPage = action.payload.currentPage || 1;
            state.totalPages = action.payload.totalPages || 1;
        },
        fetchInquiriesFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },

        // ── Place Inquiry ─────────────────────────────────────────────────
        placeInquiryRequest: (state, _action: PayloadAction<{ message?: string }>) => {
            state.placeLoading = true;
            state.placeSuccess = false;
            state.error = null;
        },
        placeInquirySuccess: (state) => {
            state.placeLoading = false;
            state.placeSuccess = true;
        },
        placeInquiryFailure: (state, action: PayloadAction<string>) => {
            state.placeLoading = false;
            state.error = action.payload;
        },
        resetPlaceInquiry: (state) => {
            state.placeLoading = false;
            state.placeSuccess = false;
            state.error = null;
        },
        // ── Inquiry Details ──────────────────────────────────────────────
        fetchInquiryDetailsRequest: (state, _action: PayloadAction<string>) => {
            state.detailsLoading = true;
            state.error = null;
            state.selectedInquiry = null;
        },
        fetchInquiryDetailsSuccess: (state, action: PayloadAction<any>) => {
            state.detailsLoading = false;
            state.selectedInquiry = action.payload;
        },
        fetchInquiryDetailsFailure: (state, action: PayloadAction<string>) => {
            state.detailsLoading = false;
            state.error = action.payload;
        },
        clearSelectedInquiry: (state) => {
            state.selectedInquiry = null;
            state.detailsLoading = false;
        },
        updateInquiryItemStatusRequest: (state, action: PayloadAction<{ inquiryId: string; diamondId: string; status: string }>) => {
            const { inquiryId, diamondId, status } = action.payload;

            // Optimistic update
            const updateItems = (items: any[]) => items?.map((item: any) => {
                if (item._id === diamondId || item.id === diamondId) {
                    return { ...item, status };
                }
                return item;
            });

            state.inquiries = state.inquiries.map((inquiry: any) => {
                if (inquiry._id === inquiryId || inquiry.id === inquiryId) {
                    return { ...inquiry, items: updateItems(inquiry.items) };
                }
                return inquiry;
            });

            if (state.selectedInquiry && (state.selectedInquiry._id === inquiryId || state.selectedInquiry.id === inquiryId)) {
                state.selectedInquiry = {
                    ...state.selectedInquiry,
                    items: updateItems(state.selectedInquiry.items)
                };
            }
        },
        updateInquiryItemStatusSuccess: (state) => {
            state.loading = false;
        },
        updateInquiryItemStatusFailure: (state, action: PayloadAction<string>) => {
            state.error = action.payload;
        },
        updateInquiryStatusRequest: (state, action: PayloadAction<{ inquiryId: string; status: string }>) => {
            const { inquiryId, status } = action.payload;
            if (state.selectedInquiry && (state.selectedInquiry.id === inquiryId || state.selectedInquiry._id === inquiryId)) {
                state.selectedInquiry.status = status;
            }
            state.inquiries = state.inquiries.map(inquiry => {
                if (inquiry.id === inquiryId || inquiry._id === inquiryId) {
                    return { ...inquiry, status };
                }
                return inquiry;
            });
        },
        updateInquiryStatusSuccess: (state) => {
            state.loading = false;
        },
        updateInquiryStatusFailure: (state, action: PayloadAction<string>) => {
            state.error = action.payload;
        },
    },
    extraReducers: (builder) => {
        // Listen to updateDiamondStatusRequest from diamond slice for optimistic update
        builder.addCase("diamond/updateDiamondStatusRequest", (state, action: any) => {
            const { id, status } = action.payload;
            
            // Search through inquiries and their items to update status optimistically
            const updateItems = (items: any[]) => items?.map((item: any) => {
                const diamond = item.diamondId || item.diamond || {};
                const diamondId = diamond._id || diamond.id || item.diamondId;
                
                if (diamondId === id || item._id === id || item.id === id) {
                    const updatedItem = { ...item };
                    if (updatedItem.diamondId?.data?.mappedData?.data) {
                        updatedItem.diamondId.data.mappedData.data.availabilityStatus = status;
                    } else if (updatedItem.diamondId?.data) {
                        updatedItem.diamondId.data.availabilityStatus = status;
                    } else if (updatedItem.diamondId) {
                        updatedItem.diamondId.availabilityStatus = status;
                    }
                    
                    updatedItem.status = status;
                    updatedItem.availabilityStatus = status;
                    
                    return updatedItem;
                }
                return item;
            });

            state.inquiries = state.inquiries.map((inquiry: any) => ({
                ...inquiry,
                items: updateItems(inquiry.items)
            }));

            if (state.selectedInquiry) {
                state.selectedInquiry = {
                    ...state.selectedInquiry,
                    items: updateItems(state.selectedInquiry.items)
                };
            }
        });
    },
});

export const {
    fetchInquiriesRequest,
    fetchInquiriesSuccess,
    fetchInquiriesFailure,
    placeInquiryRequest,
    placeInquirySuccess,
    placeInquiryFailure,
    resetPlaceInquiry,
    fetchInquiryDetailsRequest,
    fetchInquiryDetailsSuccess,
    fetchInquiryDetailsFailure,
    clearSelectedInquiry,
    updateInquiryItemStatusRequest,
    updateInquiryItemStatusSuccess,
    updateInquiryItemStatusFailure,
    updateInquiryStatusRequest,
    updateInquiryStatusSuccess,
    updateInquiryStatusFailure,
} = inquirySlice.actions;

export default inquirySlice.reducer;
