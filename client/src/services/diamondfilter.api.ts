import { API_BASE_URL } from "./baseurl";

const handleResponse = async (response: Response) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }
  return data;
};

export const getDiamondFilterConfigApi = async () => {
  const response = await fetch(`${API_BASE_URL}/diamonds/filter-config`, {
    credentials: "include",
  });
  return handleResponse(response);
};

export const getDiamondsApi = async (params: any) => {
  const searchParams = new URLSearchParams();
  Object.keys(params).forEach((key) => {
    const val = params[key];
    if (Array.isArray(val)) {
      val.forEach((v) => searchParams.append(key, v));
    } else if (val !== undefined && val !== null) {
      searchParams.append(key, val);
    }
  });

  const response = await fetch(`${API_BASE_URL}/diamonds?${searchParams.toString()}`, {
    credentials: "include",
  });
  return handleResponse(response);
};

export const getDiamondByIdApi = async (diamondId: string) => {
  const response = await fetch(`${API_BASE_URL}/diamonds/${diamondId}`, {
    credentials: "include",
  });
  return handleResponse(response);
};

export const shareDiamondApi = async (diamondId: string) => {
  const response = await fetch(`${API_BASE_URL}/diamonds/share/${diamondId}`, {
    credentials: "include",
  });
  return handleResponse(response);
};
