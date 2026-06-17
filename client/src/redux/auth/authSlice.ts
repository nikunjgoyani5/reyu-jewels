import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

/* ================= TYPES ================= */

export interface User {
  id: string;
  email: string;
  role: string | unknown;
  fullName?: string;
  userName?: string;
  companyName?: string;
  contactNo?: string;
}

export interface RegisterPayload {
  fullName: string;
  companyName?: string;
  userName?: string;
  email: string;
  password: string;
  contactNo: string;
  businessType: string;
  country: string;
}

export interface VerifyOtpPayload {
  email: string;
  otp: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface EmailPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
  confirmPassword: string;
}

interface AuthState {
  registerLoading: boolean;
  loginLoading: boolean;
  verifyOtpLoading: boolean;
  resendOtpLoading: boolean;
  forgotPasswordLoading: boolean;
  resetPasswordLoading: boolean;
  logoutLoading: boolean;

  error: string | null;
  message: string | null;

  token: string | null;
  user: User | null;
}

const initialState: AuthState = {
  registerLoading: false,
  loginLoading: false,
  verifyOtpLoading: false,
  resendOtpLoading: false,
  forgotPasswordLoading: false,
  resetPasswordLoading: false,
  logoutLoading: false,

  error: null,
  message: null,

  token: null,
  user: null,
};

type AuthSuccessPayload = {
  message: string;
  token?: string;
  user?: User;
};

/* ================= SLICE ================= */

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {

    clearMessage: (state) => {
      state.message = null;
    },

    clearError: (state) => {
      state.error = null;
    },

    resetAuthState: (state) => {
      state.registerLoading = false;
      state.loginLoading = false;
      state.verifyOtpLoading = false;
      state.resendOtpLoading = false;
      state.forgotPasswordLoading = false;
      state.resetPasswordLoading = false;
      state.logoutLoading = false;

      state.error = null;
      state.message = null;

      state.token = null;
      state.user = null;
    },

    /* ================= REGISTER ================= */

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    registerRequest: (state, _action: PayloadAction<RegisterPayload>) => {
      state.registerLoading = true;
      state.error = null;
      state.message = null;
    },

    registerSuccess: (state, action: PayloadAction<AuthSuccessPayload>) => {
      state.registerLoading = false;
      state.message = action.payload.message;
    },

    registerFailure: (state, action: PayloadAction<string>) => {
      state.registerLoading = false;
      state.error = action.payload;
    },

    /* ================= LOGIN ================= */

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    loginRequest: (state, _action: PayloadAction<LoginPayload>) => {
      state.loginLoading = true;
      state.error = null;
      state.message = null;
    },

    loginSuccess: (state, action: PayloadAction<AuthSuccessPayload>) => {
      state.loginLoading = false;
      state.message = action.payload.message;

      state.token = action.payload.token || null;
      state.user = action.payload.user || null;
    },

    loginFailure: (state, action: PayloadAction<string>) => {
      state.loginLoading = false;
      state.error = action.payload;
    },

    /* ================= VERIFY OTP ================= */

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    verifyOtpRequest: (state, _action: PayloadAction<VerifyOtpPayload>) => {
      state.verifyOtpLoading = true;
      state.error = null;
      state.message = null;
    },

    verifyOtpSuccess: (state, action: PayloadAction<AuthSuccessPayload>) => {
      state.verifyOtpLoading = false;
      state.message = action.payload.message;

      state.token = action.payload.token || null;
      state.user = action.payload.user || null;
    },

    verifyOtpFailure: (state, action: PayloadAction<string>) => {
      state.verifyOtpLoading = false;
      state.error = action.payload;
    },

    /* ================= RESEND OTP ================= */

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    resendOtpRequest: (state, _action: PayloadAction<EmailPayload>) => {
      state.resendOtpLoading = true;
      state.error = null;
      state.message = null;
    },

    resendOtpSuccess: (state, action: PayloadAction<AuthSuccessPayload>) => {
      state.resendOtpLoading = false;
      state.message = action.payload.message;
    },

    resendOtpFailure: (state, action: PayloadAction<string>) => {
      state.resendOtpLoading = false;
      state.error = action.payload;
    },

    /* ================= FORGOT PASSWORD ================= */

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    forgotPasswordRequest: (state, _action: PayloadAction<EmailPayload>) => {
      state.forgotPasswordLoading = true;
      state.error = null;
      state.message = null;
    },

    forgotPasswordSuccess: (state, action: PayloadAction<AuthSuccessPayload>) => {
      state.forgotPasswordLoading = false;
      state.message = action.payload.message;
    },

    forgotPasswordFailure: (state, action: PayloadAction<string>) => {
      state.forgotPasswordLoading = false;
      state.error = action.payload;
    },

    /* ================= RESET PASSWORD ================= */

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    resetPasswordRequest: (state, _action: PayloadAction<ResetPasswordPayload>) => {
      state.resetPasswordLoading = true;
      state.error = null;
      state.message = null;
    },

    resetPasswordSuccess: (state, action: PayloadAction<AuthSuccessPayload>) => {
      state.resetPasswordLoading = false;
      state.message = action.payload.message;
    },

    resetPasswordFailure: (state, action: PayloadAction<string>) => {
      state.resetPasswordLoading = false;
      state.error = action.payload;
    },

    /* ================= LOGOUT ================= */

    logoutRequest: (state) => {
      state.logoutLoading = true;
      state.error = null;
      state.message = null;
    },

    logoutSuccess: (state, action: PayloadAction<AuthSuccessPayload>) => {
      state.logoutLoading = false;
      state.message = action.payload.message;

      state.token = null;
      state.user = null;
    },

    logoutFailure: (state, action: PayloadAction<string>) => {
      state.logoutLoading = false;
      state.error = action.payload;
    },

  },
});

/* ================= EXPORTS ================= */

export const {
  clearMessage,
  clearError,
  resetAuthState,

  registerRequest,
  registerSuccess,
  registerFailure,

  loginRequest,
  loginSuccess,
  loginFailure,

  verifyOtpRequest,
  verifyOtpSuccess,
  verifyOtpFailure,

  resendOtpRequest,
  resendOtpSuccess,
  resendOtpFailure,

  forgotPasswordRequest,
  forgotPasswordSuccess,
  forgotPasswordFailure,

  resetPasswordRequest,
  resetPasswordSuccess,
  resetPasswordFailure,

  logoutRequest,
  logoutSuccess,
  logoutFailure,

} = authSlice.actions;

export default authSlice.reducer;