import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface StatItem {
    count: number;
    totalValue: number;
}

interface SalesTrend {
    month: string;
    salesValue: number;
}

interface StockDistribution {
    availabilityStatus: string;
    count: number;
    totalValue: number;
}

interface RecentInquiry {
    id: string;
    orderId: string;
    clientName: string;
    stoneDetails: string;
    price: number;
    date: string;
    [key: string]: any;
}

export interface DashboardData {
    stats: {
        totalStock: StatItem;
        onHold: StatItem;
        sold: StatItem;
        inquiriesToday: StatItem;
    };
    salesTrend: SalesTrend[];
    stockDistribution: StockDistribution[];
    recentInquiries: RecentInquiry[];
}

interface DashboardState {
    loading: boolean;
    data: DashboardData | null;
    error: string | null;
}

const initialState: DashboardState = {
    loading: false,
    data: null,
    error: null,
};

const dashboardSlice = createSlice({
    name: "dashboard",
    initialState,
    reducers: {
        fetchDashboardRequest: (state, _action: PayloadAction<{ startDate?: string; endDate?: string } | undefined>) => {
            state.loading = true;
            state.error = null;
        },
        fetchDashboardSuccess: (state, action: PayloadAction<DashboardData>) => {
            state.loading = false;
            state.data = action.payload;
        },
        fetchDashboardFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },
    },
    extraReducers: (builder) => {
        // Listen to updateDiamondStatusRequest from diamond slice for optimistic update
        builder.addCase("diamond/updateDiamondStatusRequest", (state, action: any) => {
            if (!state.data) return;
            const { id, status } = action.payload;
            
            // Search through recent inquiries and their items to update status optimistically
            state.data.recentInquiries = state.data.recentInquiries.map((inquiry: any) => ({
                ...inquiry,
                items: inquiry.items?.map((item: any) => {
                    const diamond = item.diamondId || item.diamond || {};
                    const diamondId = diamond._id || diamond.id || item.diamondId;
                    
                    if (diamondId === id || item.id === id || item._id === id) {
                        // Update status in all possible nested paths for mapper to pick up
                        const updatedItem = { ...item };
                        if (updatedItem.diamondId?.data?.mappedData?.data) {
                            updatedItem.diamondId.data.mappedData.data.availabilityStatus = status;
                        } else if (updatedItem.diamondId?.data) {
                            updatedItem.diamondId.data.availabilityStatus = status;
                        } else if (updatedItem.diamondId) {
                            updatedItem.diamondId.availabilityStatus = status;
                        }
                        
                        // Also update status top-level just in case
                        updatedItem.status = status;
                        updatedItem.availabilityStatus = status;
                        
                        return updatedItem;
                    }
                    return item;
                })
            }));
        });
    },
});

export const {
    fetchDashboardRequest,
    fetchDashboardSuccess,
    fetchDashboardFailure,
} = dashboardSlice.actions;

export default dashboardSlice.reducer;
