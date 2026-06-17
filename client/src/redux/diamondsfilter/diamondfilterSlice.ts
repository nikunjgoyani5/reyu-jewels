import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterConfig {
  shape?: FilterOption[];
  growthType?: FilterOption[];
  lab?: FilterOption[];
  color?: FilterOption[];
  fancyColor?: FilterOption[];
  fancySecondaryColor?: FilterOption[];
  clarity?: FilterOption[];
  cut?: FilterOption[];
  polish?: FilterOption[];
  symmetry?: FilterOption[];
  fluorescence?: FilterOption[];
  fluorescenceColor?: FilterOption[];
  intensity?: FilterOption[];
  overtone?: FilterOption[];
  availabilityStatus?: FilterOption[];
  culet?: FilterOption[];
  shade?: FilterOption[];
  blackInclusion?: FilterOption[];
  showOnly?: FilterOption[];
  stoneType?: FilterOption[];
  treat?: FilterOption[];
  starLength?: FilterOption[];
  lowerHalfLength?: FilterOption[];
}

interface DiamondState {
  filterConfig: FilterConfig | null;
  loading: boolean;
  error: string | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  activeFilters: Record<string, any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  diamondsList: any[];
  diamondsTotal: number;
  pagination: {
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  } | null;
}

const initialState: DiamondState = {
  filterConfig: null,
  loading: false,
  error: null,
  activeFilters: {},
  diamondsList: [],
  diamondsTotal: 0,
  pagination: null,
};

const diamondFilterSlice = createSlice({
  name: "diamondFilter",
  initialState,
  reducers: {
    // FILTER CONFIG
    fetchFilterConfigRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchFilterConfigSuccess: (state, action: PayloadAction<FilterConfig>) => {
      state.loading = false;
      state.filterConfig = action.payload;
    },
    fetchFilterConfigFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    // ACTIVE FILTERS
    setFilter: (state, action: PayloadAction<{ key: string; value: any }>) => {
      state.activeFilters[action.payload.key] = action.payload.value;
    },
    syncFilters: (state, action: PayloadAction<Record<string, any>>) => {
      state.activeFilters = action.payload;
    },
    resetFilters: (state) => {
      state.activeFilters = {};
    },

    // DIAMONDS LIST
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    fetchDiamondsRequest: (state, _action: PayloadAction<any>) => {
      state.loading = true;
      state.error = null;
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    fetchDiamondsSuccess: (
      state,
      action: PayloadAction<{
        diamonds: any[];
        total: number;
        pagination?: DiamondState["pagination"];
      }>
    ) => {
      state.loading = false;
      state.diamondsList = action.payload.diamonds;
      state.diamondsTotal = action.payload.total;
      if (action.payload.pagination) {
        state.pagination = action.payload.pagination;
      }
    },
    fetchDiamondsFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const {
  fetchFilterConfigRequest,
  fetchFilterConfigSuccess,
  fetchFilterConfigFailure,
  fetchDiamondsRequest,
  fetchDiamondsSuccess,
  fetchDiamondsFailure,
  setFilter,
  syncFilters,
  resetFilters,
} = diamondFilterSlice.actions;

export default diamondFilterSlice.reducer;
