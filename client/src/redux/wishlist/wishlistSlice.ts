import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface WishlistItem {
  id: string;
  diamondId: string;
  // Add other diamond properties if returned by wishlist API
}

interface WishlistState {
  items: any[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
    hasNext: boolean;
    hasPrev: boolean;
  } | null;
  loading: boolean;
  isFetched: boolean;
  toggleLoading: string | null; // Stores diamondId being toggled
  error: string | null;
}

const initialState: WishlistState = {
  items: [],
  pagination: null,
  loading: false,
  isFetched: false,
  toggleLoading: null,
  error: null,
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    // FETCH WISHLIST
    fetchWishlistRequest: (state, _action: PayloadAction<{ page?: number; limit?: number } | undefined>) => {
      state.loading = true;
      state.error = null;
    },
    fetchWishlistSuccess: (state, action: PayloadAction<{ items: any[]; pagination: any } | any[]>) => {
      state.loading = false;
      state.isFetched = true;
      if (Array.isArray(action.payload)) {
        state.items = action.payload;
        state.pagination = null;
      } else {
        state.items = action.payload?.items || [];
        state.pagination = action.payload?.pagination || null;
      }
    },
    fetchWishlistFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    // TOGGLE WISHLIST
    toggleWishlistRequest: (state, _action: PayloadAction<string>) => {
      state.toggleLoading = _action.payload;
      state.error = null;
    },
    toggleWishlistSuccess: (state, action: PayloadAction<{ diamondId: string; message: string; data?: any }>) => {
      state.toggleLoading = null;
      const { diamondId, data, message } = action.payload;
      console.log(action.payload)
      const lowerMessage = (message || "").toLowerCase();
      const isRemoval = lowerMessage.includes("removed") || lowerMessage.includes("deleted");

      const existingItemIndex = state.items.findIndex(item =>
        item.id === diamondId ||
        item.diamondId === diamondId ||
        item.stoneId === diamondId ||
        item.wishlistEntryId === diamondId
      );

      if (existingItemIndex !== -1) {
        // Hard removal from state for clean UI
        state.items.splice(existingItemIndex, 1);
        if (state.pagination && state.pagination.total > 0) {
          state.pagination.total -= 1;
        }
      } else if (isRemoval) {
        // Item was removed but not in local state (e.g. on Cart page)
        if (state.pagination && state.pagination.total > 0) {
          state.pagination.total -= 1;
        }
      } else if (data) {
        // Add new item
        state.items.push({
          ...data,
          isRemoved: false
        });
        if (state.pagination) {
          state.pagination.total += 1;
        }
      }
    },
    toggleWishlistFailure: (state, action: PayloadAction<string>) => {
      state.toggleLoading = null;
      state.error = action.payload;
    },

    // Manual item removal for immediate UI update if needed
    removeItemFromWishlist: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => (item.id !== action.payload && item.diamondId !== action.payload));
    }
  },
});

export const {
  fetchWishlistRequest,
  fetchWishlistSuccess,
  fetchWishlistFailure,
  toggleWishlistRequest,
  toggleWishlistSuccess,
  toggleWishlistFailure,
  removeItemFromWishlist,
} = wishlistSlice.actions;

export default wishlistSlice.reducer;
