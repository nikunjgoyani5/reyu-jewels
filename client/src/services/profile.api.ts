import { API_BASE_URL } from "./baseurl";

export const fetchAdminProfileApi = async () => {
    const response = await fetch(`${API_BASE_URL}/admin/profile`, {
        method: "GET",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to fetch profile");
    }

    return response.json();
};

export const updateAdminProfileApi = async (data: any) => {
    const response = await fetch(`${API_BASE_URL}/admin/profile`, {
        method: "PUT",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to update profile");
    }

    return response.json();
};
