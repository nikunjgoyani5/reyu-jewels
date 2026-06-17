// auth.api.ts
import type {
  RegisterPayload,
  LoginPayload,
  VerifyOtpPayload,
  EmailPayload,
  ResetPasswordPayload,
} from "../redux/auth/authSlice";

import { API_BASE_URL } from "./baseurl";

const BASE_URL = API_BASE_URL;

const defaultHeaders = {
  "Content-Type": "application/json",
};

const handleResponse = async (response: Response) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }
  return data;
};

/* ================= AUTH API ================= */

// REGISTER
export const registerApi = async (data: RegisterPayload) => {
  const response = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: defaultHeaders,
    body: JSON.stringify(data),
    credentials: "include", // keep cookie
  });
  return handleResponse(response);
};

// LOGIN
export const loginApi = async (data: LoginPayload) => {
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: defaultHeaders,
    body: JSON.stringify(data),
    credentials: "include",
  });
  return handleResponse(response);
};

// VERIFY OTP
export const verifyOtpApi = async (data: VerifyOtpPayload) => {
  const response = await fetch(`${BASE_URL}/auth/verify-otp`, {
    method: "POST",
    headers: defaultHeaders,
    body: JSON.stringify(data),
    credentials: "include",
  });
  return handleResponse(response);
};

// RESEND OTP
export const resendOtpApi = async (data: EmailPayload) => {
  const response = await fetch(`${BASE_URL}/auth/resend-otp`, {
    method: "POST",
    headers: defaultHeaders,
    body: JSON.stringify(data),
    credentials: "include",
  });
  return handleResponse(response);
};

// FORGOT PASSWORD
export const forgotPasswordApi = async (data: EmailPayload) => {
  const response = await fetch(`${BASE_URL}/auth/forgot-password`, {
    method: "POST",
    headers: defaultHeaders,
    body: JSON.stringify(data),
    credentials: "include",
  });
  return handleResponse(response);
};

// RESET PASSWORD
export const resetPasswordApi = async (data: ResetPasswordPayload) => {
  const { token, password, confirmPassword } = data;
  const response = await fetch(`${BASE_URL}/auth/reset-password?token=${token}`, {
    method: "POST",
    headers: defaultHeaders,
    body: JSON.stringify({ password, confirmPassword }),
    credentials: "include",
  });
  return handleResponse(response);
};

// LOGOUT
export const logoutApi = async () => {
  const response = await fetch(`${BASE_URL}/auth/logout`, {
    method: "POST",
    headers: defaultHeaders,
    credentials: "include",
  });
  return handleResponse(response);
};