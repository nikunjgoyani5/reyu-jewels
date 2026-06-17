import { API_BASE_URL } from "./baseurl";

export const fetchUserDashboardDataApi = async () => {
    const url = `${API_BASE_URL}/user/dashboard`;

    const response = await fetch(url, {
        method: "GET",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to fetch user dashboard data");
    }

    return response.json();
};

export const deleteSavedSearchApi = async (id: string) => {
    const url = `${API_BASE_URL}/saved-searches/${id}`;

    const response = await fetch(url, {
        method: "DELETE",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to delete saved search");
    }

    return response.json();
};
