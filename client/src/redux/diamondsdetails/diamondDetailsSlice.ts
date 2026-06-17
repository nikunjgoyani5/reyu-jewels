import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Diamond } from "../../types/diamond.types";

interface DiamondDetailsState {
  diamond: Diamond | null;
  loading: boolean;
  error: string | null;
}

const initialState: DiamondDetailsState = {
  diamond: null,
  loading: false,
  error: null,
};

const diamondDetailsSlice = createSlice({
  name: "diamondDetails",
  initialState,
  reducers: {
    fetchDiamondDetailsRequest: (state, _action: PayloadAction<string>) => {
      state.loading = true;
      state.error = null;
      state.diamond = null;
    },
    fetchDiamondDetailsSuccess: (state, action: PayloadAction<Diamond>) => {
      state.loading = false;
      state.diamond = action.payload;
    },
    fetchDiamondDetailsFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    resetDiamondDetails: (state) => {
      state.diamond = null;
      state.loading = false;
      state.error = null;
    },
  },
});

export const {
  fetchDiamondDetailsRequest,
  fetchDiamondDetailsSuccess,
  fetchDiamondDetailsFailure,
  resetDiamondDetails,
} = diamondDetailsSlice.actions;

export default diamondDetailsSlice.reducer;
