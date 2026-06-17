import { API_BASE_URL } from "./baseurl";

const handleResponse = async (response: Response) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }
  return data;
};

export const toggleWishlistApi = async (diamondId: string, token: string) => {
  const response = await fetch(`${API_BASE_URL}/wishlist/toggle`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: token,
    },
    body: JSON.stringify({ diamondId }),
    credentials: "include",
  });
  return handleResponse(response);
};

export const fetchWishlistApi = async (token: string, page: number = 1, limit: number = 10) => {
  const response = await fetch(`${API_BASE_URL}/wishlist?page=${page}&limit=${limit}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
    credentials: "include",
  });
  return handleResponse(response);
};
