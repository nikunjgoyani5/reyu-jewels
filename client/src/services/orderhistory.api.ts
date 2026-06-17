const BASE_URL = "/api";

const handleResponse = async (response: Response) => {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

export const fetchOrderHistoryApi = async (page: number = 1, limit: number = 10, token?: string | null) => {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}/user/orders?page=${page}&limit=${limit}`, {
    method: "GET",
    credentials: "include",
    headers,
  });

  return handleResponse(response);
};

export const fetchOrderDetailsApi = async (orderId: string, token?: string | null) => {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}/user/orders/${orderId}`, {
    method: "GET",
    credentials: "include",
    headers,
  });

  return handleResponse(response);
};

export const raiseOrderIssueApi = async (orderId: string, message: string, token?: string | null) => {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}/user/orders/issues`, {
    method: "POST",
    credentials: "include",
    headers,
    body: JSON.stringify({ orderId, message }),
  });

  return handleResponse(response);
};
