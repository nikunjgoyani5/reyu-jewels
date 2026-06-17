import { call, put, takeLatest } from "redux-saga/effects";
import type { SagaIterator } from "redux-saga";
import { toast } from "react-hot-toast";

import {
  registerRequest, registerSuccess, registerFailure,
  loginRequest, loginSuccess, loginFailure,
  verifyOtpRequest, verifyOtpSuccess, verifyOtpFailure,
  resendOtpRequest, resendOtpSuccess, resendOtpFailure,
  forgotPasswordRequest, forgotPasswordSuccess, forgotPasswordFailure,
  resetPasswordRequest, resetPasswordSuccess, resetPasswordFailure,
  logoutRequest, logoutSuccess, logoutFailure,
} from "./authSlice";

import {
  registerApi,
  loginApi,
  verifyOtpApi,
  resendOtpApi,
  forgotPasswordApi,
  resetPasswordApi,
  logoutApi
} from "../../services/auth.api";


// REGISTER
function* handleRegister(action: ReturnType<typeof registerRequest>): SagaIterator {
  try {
    const response = yield call(registerApi, action.payload);
    const { message } = response;
    yield put(registerSuccess({ message }));
    toast.success(message || "Registration successful");
  } catch (error: any) {
    const message = error.message || "Registration failed";
    yield put(registerFailure(message));
    toast.error(message);
  }
}


// LOGIN
function* handleLogin(action: ReturnType<typeof loginRequest>): SagaIterator {
  try {
    const response = yield call(loginApi, action.payload);
    const { data, message } = response;

    yield put(loginSuccess({
      token: data.token,
      user: data.user,
      message
    }));

    toast.success(message || "Login successful");
  } catch (error: any) {
    const message = error.message || "Login failed";
    yield put(loginFailure(message));
    toast.error(message);
  }
}


// VERIFY OTP
function* handleVerifyOtp(action: ReturnType<typeof verifyOtpRequest>): SagaIterator {
  try {
    const response = yield call(verifyOtpApi, action.payload);
    const { data, message } = response;

    yield put(verifyOtpSuccess({
      token: data.token,
      user: data.user,
      message
    }));

    toast.success(message || "OTP verified successfully");
  } catch (error: any) {
    const message = error.message || "OTP verification failed";
    yield put(verifyOtpFailure(message));
    toast.error(message);
  }
}


// RESEND OTP
function* handleResendOtp(action: ReturnType<typeof resendOtpRequest>): SagaIterator {
  try {
    const response = yield call(resendOtpApi, action.payload);
    const { message } = response;
    yield put(resendOtpSuccess({ message }));
    toast.success(message || "OTP resent successfully");
  } catch (error: any) {
    const message = error.message || "Resend OTP failed";
    yield put(resendOtpFailure(message));
    toast.error(message);
  }
}


// FORGOT PASSWORD
function* handleForgotPassword(action: ReturnType<typeof forgotPasswordRequest>): SagaIterator {
  try {
    const response = yield call(forgotPasswordApi, action.payload);
    const { message } = response;
    yield put(forgotPasswordSuccess({ message }));
    toast.success(message || "Password reset link sent");
  } catch (error: any) {
    const message = error.message || "Forgot password failed";
    yield put(forgotPasswordFailure(message));
    toast.error(message);
  }
}


// RESET PASSWORD
function* handleResetPassword(action: ReturnType<typeof resetPasswordRequest>): SagaIterator {
  try {
    const response = yield call(resetPasswordApi, action.payload);
    const { message } = response;
    yield put(resetPasswordSuccess({ message }));
    toast.success(message || "Password reset successful");
  } catch (error: any) {
    const message = error.message || "Password reset failed";
    yield put(resetPasswordFailure(message));
    toast.error(message);
  }
}

// LOGOUT
function* handleLogout(): SagaIterator {
  try {
    // Logout uses cookie-based session (`credentials: "include"`), so no token arg is needed.
    const response = yield call(logoutApi);
    const { message } = response;
    yield put(logoutSuccess({ message }));
    toast.success(message || "Logged out successfully");
  } catch (error: any) {
    const message = error.message || "Logout failed";
    yield put(logoutFailure(message));
    toast.error(message);
  }
}

export default function* authSaga() {
  yield takeLatest(registerRequest.type, handleRegister);
  yield takeLatest(loginRequest.type, handleLogin);
  yield takeLatest(verifyOtpRequest.type, handleVerifyOtp);
  yield takeLatest(resendOtpRequest.type, handleResendOtp);
  yield takeLatest(forgotPasswordRequest.type, handleForgotPassword);
  yield takeLatest(resetPasswordRequest.type, handleResetPassword);
  yield takeLatest(logoutRequest.type, handleLogout);
}