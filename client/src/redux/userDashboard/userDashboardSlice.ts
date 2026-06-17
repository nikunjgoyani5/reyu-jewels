import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { type DashboardData } from "../../pages/user/userdashboard/dashboard.types";

interface UserDashboardState {
    loading: boolean;
    data: DashboardData | null;
    error: string | null;
}

const initialState: UserDashboardState = {
    loading: false,
    data: null,
    error: null,
};

const userDashboardSlice = createSlice({
    name: "userDashboard",
    initialState,
    reducers: {
        fetchUserDashboardRequest: (state) => {
            state.loading = true;
            state.error = null;
        },
        fetchUserDashboardSuccess: (state, action: PayloadAction<DashboardData>) => {
            state.loading = false;
            state.data = action.payload;
        },
        fetchUserDashboardFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },
        deleteSavedSearchRequest: (state, _action: PayloadAction<string>) => {
            state.loading = true;
            state.error = null;
        },
        deleteSavedSearchSuccess: (state, action: PayloadAction<string>) => {
            state.loading = false;
            if (state.data) {
                state.data.savedSearches = state.data.savedSearches.filter(
                    (s) => s.id !== action.payload
                );
            }
        },
        deleteSavedSearchFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },
    },
});

export const {
    fetchUserDashboardRequest,
    fetchUserDashboardSuccess,
    fetchUserDashboardFailure,
    deleteSavedSearchRequest,
    deleteSavedSearchSuccess,
    deleteSavedSearchFailure,
} = userDashboardSlice.actions;

export default userDashboardSlice.reducer;
