import { API_BASE_URL } from "./baseurl";

export const fetchDashboardDataApi = async (startDate?: string, endDate?: string) => {
  let url = `${API_BASE_URL}/admin/dashboard`;
  const params = new URLSearchParams();

  if (startDate) params.append("start", startDate);
  if (endDate) params.append("end", endDate);
  if (params.toString()) url += `?${params.toString()}`;

  const response = await fetch(url, {
    method: "GET",
    credentials: "include", // sends cookies automatically
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || "Failed to fetch dashboard data");
  }

  return response.json();
};