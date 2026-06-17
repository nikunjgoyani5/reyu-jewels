import { API_BASE_URL } from "./baseurl";

const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || "Something went wrong");
  }
  return await response.json();
};

export const fetchRecentInquiriesApi = async (params?: { page?: number; limit?: number }, token?: string | null) => {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const { page = 1, limit = 10 } = params || {};
  const response = await fetch(`${API_BASE_URL}/inquiries/recent?page=${page}&limit=${limit}`, {
    method: "GET",
    credentials: "include",
    headers,
  });

  return handleResponse(response);
};

export const fetchInquiryDetailsApi = async (inquiryId: string, token?: string | null) => {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/inquiries/my/${inquiryId}`, {
    method: "GET",
    credentials: "include",
    headers,
  });

  return handleResponse(response);
};
