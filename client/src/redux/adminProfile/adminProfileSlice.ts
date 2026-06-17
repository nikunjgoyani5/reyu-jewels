import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface AdminProfile {
    fullName: string;
    companyName: string;
    email: string;
    contactNo: string;
    officeAddress: string;
    [key: string]: any;
}

interface AdminProfileState {
    profile: AdminProfile | null;
    loading: boolean;
    updateLoading: boolean;
    error: string | null;
    updateError: string | null;
}

const initialState: AdminProfileState = {
    profile: null,
    loading: false,
    updateLoading: false,
    error: null,
    updateError: null,
};

const adminProfileSlice = createSlice({
    name: "adminProfile",
    initialState,
    reducers: {
        fetchProfileRequest: (state) => {
            state.loading = true;
            state.error = null;
        },
        fetchProfileSuccess: (state, action: PayloadAction<AdminProfile>) => {
            state.loading = false;
            state.profile = action.payload;
        },
        fetchProfileFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },
        updateProfileRequest: (state, _action: PayloadAction<AdminProfile>) => {
            state.updateLoading = true;
            state.updateError = null;
        },
        updateProfileSuccess: (state, action: PayloadAction<AdminProfile>) => {
            state.updateLoading = false;
            state.profile = action.payload;
        },
        updateProfileFailure: (state, action: PayloadAction<string>) => {
            state.updateLoading = false;
            state.updateError = action.payload;
        },
    },
});

export const {
    fetchProfileRequest,
    fetchProfileSuccess,
    fetchProfileFailure,
    updateProfileRequest,
    updateProfileSuccess,
    updateProfileFailure,
} = adminProfileSlice.actions;

export default adminProfileSlice.reducer;
