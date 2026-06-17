import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface BasketItem {
    diamondId: string;
    image: string;
    shape: string;
    carat: number;
    color: string;
    whiteColor?: string;
    fancyPrimaryColor?: string;
    clarity: string;
    cut: string;
    lab: string;
    quantity: number;
    pricePerCt?: number;
    priceSnapshot: {
        pricePerCarat: number;
        totalPrice: number;
        totalCarat: number;
    };
}

export interface BasketState {
    // Basket data
    items: BasketItem[];
    totalPrice: number;
    basketId:any
    isFetched: boolean;
    loading: boolean;
    error: string | null;

    // Add to basket
    addLoading: boolean;
    addSuccess: boolean;
    addError: string | null;

    // Remove from basket
    removeLoading: boolean;
    removeSuccess: boolean;
    removeError: string | null;

    // Clear basket
    clearLoading: boolean;
    clearSuccess: boolean;
    clearError: string | null;

    // Recommendations
    recommendations: any[];
    recommendationsLoading: boolean;
    recommendationsError: string | null;
}

const initialState: BasketState = {
    items: [],
    basketId: null,
    totalPrice: 0,
    isFetched: false,
    loading: false,
    error: null,

    addLoading: false,
    addSuccess: false,
    addError: null,

    removeLoading: false,
    removeSuccess: false,
    removeError: null,

    clearLoading: false,
    clearSuccess: false,
    clearError: null,

    recommendations: [],
    recommendationsLoading: false,
    recommendationsError: null,
};

// ─── Slice ────────────────────────────────────────────────────────────────────

const basketSlice = createSlice({
    name: "basket",
    initialState,
    reducers: {
        // ── Fetch basket ──────────────────────────────────────────────────
        fetchBasketRequest: (state) => {
            state.loading = true;
            state.error = null;
        },
        fetchBasketSuccess: (state, action: PayloadAction<{ items: BasketItem[]; totalPrice: number,basketId:string }>) => {
            state.loading = false;
            state.isFetched = true;
            state.basketId = action.payload.basketId;
            state.items = action.payload.items;
            state.totalPrice = action.payload.totalPrice;
        },
        fetchBasketFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },

        // ── Add to basket ─────────────────────────────────────────────────
        addToBasketRequest: (state, _action: PayloadAction<{ diamondId: string; quantity?: number }>) => {
            state.addLoading = true;
            state.addSuccess = false;
            state.addError = null;
        },
        addToBasketSuccess: (state) => {
            state.addLoading = false;
            state.addSuccess = true;
        },
        addToBasketFailure: (state, action: PayloadAction<string>) => {
            state.addLoading = false;
            state.addError = action.payload;
        },
        resetAddToBasket: (state) => {
            state.addLoading = false;
            state.addSuccess = false;
            state.addError = null;
        },

        // ── Remove from basket ────────────────────────────────────────────
        removeFromBasketRequest: (state, _action: PayloadAction<string>) => {
            state.removeLoading = true;
            state.removeSuccess = false;
            state.removeError = null;
        },
        removeFromBasketSuccess: (state) => {
            state.removeLoading = false;
            state.removeSuccess = true;
        },
        removeFromBasketFailure: (state, action: PayloadAction<string>) => {
            state.removeLoading = false;
            state.removeError = action.payload;
        },
        resetRemoveFromBasket: (state) => {
            state.removeLoading = false;
            state.removeSuccess = false;
            state.removeError = null;
        },

        // ── Clear basket ──────────────────────────────────────────────────
        clearBasketRequest: (state) => {
            state.clearLoading = true;
            state.clearSuccess = false;
            state.clearError = null;
        },
        clearBasketSuccess: (state) => {
            state.clearLoading = false;
            state.clearSuccess = true;
            state.items = [];
            state.totalPrice = 0;
        },
        clearBasketFailure: (state, action: PayloadAction<string>) => {
            state.clearLoading = false;
            state.clearError = action.payload;
        },
        resetClearBasket: (state) => {
            state.clearLoading = false;
            state.clearSuccess = false;
            state.clearError = null;
        },

        // ── Optimistic local quantity update ──────────────────────────────
        updateItemQuantityLocal: (state, action: PayloadAction<{ diamondId: string, perform: string }>) => {
            const { diamondId, perform } = action.payload;
            // console.log(quantity)
            const item = state.items.find(i => i.diamondId === diamondId);
            if (item) {
                item.quantity = item.quantity + 1;
                // Recalculate totalPrice
                state.totalPrice = state.items.reduce(
                    (sum, i) => sum + (i.priceSnapshot.totalPrice * i.quantity), 0
                );
            }
        },

        // ── Optimistic local quantity decrease ───────────────────────────
        decreaseItemQuantityLocal: (state, action: PayloadAction<{ diamondId: string }>) => {
            const { diamondId } = action.payload;
            const item = state.items.find(i => i.diamondId === diamondId);
            if (item && item.quantity > 1) {
                item.quantity = item.quantity - 1;
                // console.log(item.quantity,"hih")
                // Recalculate totalPrice
                state.totalPrice = state.items.reduce(
                    (sum, i) => sum + (i.priceSnapshot.totalPrice * i.quantity), 0
                );
            }
        },

        // ── Recommendations ───────────────────────────────────────────────
        fetchRecommendationsRequest: (state) => {
            state.recommendationsLoading = true;
            state.recommendationsError = null;
        },
        fetchRecommendationsSuccess: (state, action: PayloadAction<any[]>) => {
            state.recommendationsLoading = false;
            state.recommendations = action.payload;
        },
        fetchRecommendationsFailure: (state, action: PayloadAction<string>) => {
            state.recommendationsLoading = false;
            state.recommendationsError = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder.addMatcher(
            (action) => action.type === "wishlist/toggleWishlistSuccess",
            (state, action: PayloadAction<{ diamondId: string; message: string; data?: any }>) => {
                const { diamondId, message } = action.payload;
                const rec = state.recommendations.find(r => r.diamondId === diamondId || r._id === diamondId);
                if (rec) {
                    const lowerMessage = (message || "").toLowerCase();
                    if (lowerMessage.includes("removed") || lowerMessage.includes("deleted")) {
                        rec.isWishlisted = false;
                    } else {
                        rec.isWishlisted = true;
                    }
                }
            }
        );
    },
});

export const {
    fetchBasketRequest,
    fetchBasketSuccess,
    fetchBasketFailure,

    addToBasketRequest,
    addToBasketSuccess,
    addToBasketFailure,
    resetAddToBasket,

    removeFromBasketRequest,
    removeFromBasketSuccess,
    removeFromBasketFailure,
    resetRemoveFromBasket,

    clearBasketRequest,
    clearBasketSuccess,
    clearBasketFailure,
    resetClearBasket,

    updateItemQuantityLocal,
    decreaseItemQuantityLocal,

    fetchRecommendationsRequest,
    fetchRecommendationsSuccess,
    fetchRecommendationsFailure,
} = basketSlice.actions;

export default basketSlice.reducer;
