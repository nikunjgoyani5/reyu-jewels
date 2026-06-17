import { API_BASE_URL } from "./baseurl";

export interface InquiryFilters {
    minAmount?: number;
    maxAmount?: number;
    startDate?: string;
    endDate?: string;
    minDiamonds?: number;
    maxDiamonds?: number;
    status?: string;
    search?: string;
}

export const getAllInquiriesApi = async (page: number = 1, limit: number = 10, filters: InquiryFilters = {}) => {
    const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
    });

    if (filters.minAmount) params.append("minAmount", filters.minAmount.toString());
    if (filters.maxAmount) params.append("maxAmount", filters.maxAmount.toString());
    if (filters.startDate) params.append("startDate", filters.startDate);
    if (filters.endDate) params.append("endDate", filters.endDate);
    if (filters.minDiamonds) params.append("minDiamonds", filters.minDiamonds.toString());
    if (filters.maxDiamonds) params.append("maxDiamonds", filters.maxDiamonds.toString());
    if (filters.status && filters.status !== "All") params.append("status", filters.status);
    if (filters.search) params.append("search", filters.search);

    const response = await fetch(`${API_BASE_URL}/inquiries?${params.toString()}`, {
        method: "GET",
        credentials: "include",
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to fetch inquiries");
    }

    return response.json();
};

export const placeInquiryApi = async (message: string = "") => {
    const response = await fetch(`${API_BASE_URL}/inquiries`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            message,
            useBasket: true,
        }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to place inquiry");
    }

    return response.json();
};

export const getInquiryDetailsApi = async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/inquiries/${id}`, {
        method: "GET",
        credentials: "include",
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to fetch inquiry details");
    }

    return response.json();
};

export const updateInquiryItemStatusApi = async (inquiryId: string, diamondId: string, status: string) => {
    const response = await fetch(`${API_BASE_URL}/inquiries/${inquiryId}/items/${diamondId}/status`, {
        method: "PATCH",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to update inquiry item status");
    }

    return response.json();
};

export const updateInquiryStatusApi = async (inquiryId: string, status: string) => {
    const response = await fetch(`${API_BASE_URL}/inquiries/status/${inquiryId}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to update inquiry status");
    }

    return response.json();
};
