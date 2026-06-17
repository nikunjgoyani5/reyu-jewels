import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface SavedSearch {
  _id: string;
  name: string;
  filters: any;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

interface SavedSearchState {
  items: SavedSearch[];
  total: number;
  loading: boolean;
  error: string | null;
  
  createLoading: boolean;
  updateLoading: boolean;
  deleteLoading: boolean;
  
  currentSearch: SavedSearch | null;
  getLoading: boolean;
}

const initialState: SavedSearchState = {
  items: [],
  total: 0,
  loading: false,
  error: null,
  
  createLoading: false,
  updateLoading: false,
  deleteLoading: false,
  
  currentSearch: null,
  getLoading: false,
};

const savedSearchSlice = createSlice({
  name: "savedSearch",
  initialState,
  reducers: {
    // List
    listSavedSearchesRequest: (state, _action: PayloadAction<{ page?: number; limit?: number; search?: string }>) => {
      state.loading = true;
      state.error = null;
    },
    listSavedSearchesSuccess: (state, action: PayloadAction<{ savedSearches: SavedSearch[]; total: number }>) => {
      state.loading = false;
      state.items = action.payload.savedSearches;
      state.total = action.payload.total;
    },
    listSavedSearchesFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    // Get By ID
    getSavedSearchByIdRequest: (state, _action: PayloadAction<string>) => {
      state.getLoading = true;
      state.error = null;
      state.currentSearch = null;
    },
    getSavedSearchByIdSuccess: (state, action: PayloadAction<SavedSearch>) => {
      state.getLoading = false;
      state.currentSearch = action.payload;
    },
    getSavedSearchByIdFailure: (state, action: PayloadAction<string>) => {
      state.getLoading = false;
      state.error = action.payload;
    },

    // Create
    createSavedSearchRequest: (state, _action: PayloadAction<any>) => {
      state.createLoading = true;
      state.error = null;
    },
    createSavedSearchSuccess: (state, action: PayloadAction<SavedSearch>) => {
      state.createLoading = false;
      state.items.unshift(action.payload);
    },
    createSavedSearchFailure: (state, action: PayloadAction<string>) => {
      state.createLoading = false;
      state.error = action.payload;
    },

    // Update
    updateSavedSearchRequest: (state, _action: PayloadAction<{ id: string; data: any }>) => {
      state.updateLoading = true;
      state.error = null;
    },
    updateSavedSearchSuccess: (state, action: PayloadAction<SavedSearch>) => {
      state.updateLoading = false;
      const index = state.items.findIndex(item => item._id === action.payload._id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },
    updateSavedSearchFailure: (state, action: PayloadAction<string>) => {
      state.updateLoading = false;
      state.error = action.payload;
    },

    // Delete
    deleteSavedSearchRequest: (state, _action: PayloadAction<string>) => {
      state.deleteLoading = true;
      state.error = null;
    },
    deleteSavedSearchSuccess: (state, action: PayloadAction<string>) => {
      state.deleteLoading = false;
      state.items = state.items.filter(item => item._id !== action.payload);
    },
    deleteSavedSearchFailure: (state, action: PayloadAction<string>) => {
      state.deleteLoading = false;
      state.error = action.payload;
    },
  },
});

export const {
  listSavedSearchesRequest,
  listSavedSearchesSuccess,
  listSavedSearchesFailure,
  getSavedSearchByIdRequest,
  getSavedSearchByIdSuccess,
  getSavedSearchByIdFailure,
  createSavedSearchRequest,
  createSavedSearchSuccess,
  createSavedSearchFailure,
  updateSavedSearchRequest,
  updateSavedSearchSuccess,
  updateSavedSearchFailure,
  deleteSavedSearchRequest,
  deleteSavedSearchSuccess,
  deleteSavedSearchFailure,
} = savedSearchSlice.actions;

export default savedSearchSlice.reducer;
