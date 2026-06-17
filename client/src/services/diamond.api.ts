import { API_BASE_URL } from "./baseurl";


export const addDiamondApi = async (data: FormData) => {
    const response = await fetch(`${API_BASE_URL}/diamonds`, {
        method: "POST",
        credentials: "include",
        body: data,
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to add manual diamond entry");
    }

    return response.json();
};

export const importDiamondExcelApi = async (data: FormData) => {
    const response = await fetch(`${API_BASE_URL}/diamonds/import/upload`, {
        method: "POST",
        credentials: "include",
        body: data,
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        if (errorData) throw errorData;
        throw new Error("Failed to import excel file");
    }

    return response.json();
};

export const fetchDiamondPreviewApi = async (sessionId: string, page: number = 1, limit: number = 200) => {
    const response = await fetch(`${API_BASE_URL}/diamonds/import/preview/${sessionId}?page=${page}&limit=${limit}`, {
        method: "GET",
        credentials: "include",
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to fetch excel preview");
    }

    return response.json();
};

export const confirmDiamondImportApi = async (sessionId: string) => {
    const response = await fetch(`${API_BASE_URL}/diamonds/import/confirm/${sessionId}`, {
        method: "POST",
        credentials: "include",
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        if (errorData) throw errorData;
        throw new Error("Failed to confirm excel import");
    }

    return response.json();
};

export interface DiamondFilters {
    minAmount?: number;
    maxAmount?: number;
    minCarat?: number;
    maxCarat?: number;
    color?: string;
    colorType?: 'White' | 'Fancy';
    whiteColor?: string;
    fancyPrimaryColor?: string;
    clarity?: string;
    status?: string;
    search?: string;
}

export const fetchAllDiamondsApi = async (page: number = 1, limit: number = 10, filters: DiamondFilters = {}) => {
    const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
    });

    if (filters.minAmount) params.append("minPricePerCt", filters.minAmount.toString());
    if (filters.maxAmount) params.append("maxPricePerCt", filters.maxAmount.toString());
    if (filters.minCarat) params.append("minCarat", filters.minCarat.toString());
    if (filters.maxCarat) params.append("maxCarat", filters.maxCarat.toString());
    if (filters.color) params.append("color", filters.color);
    if (filters.colorType) params.append("colorType", filters.colorType);
    if (filters.whiteColor) params.append("whiteColor", filters.whiteColor);
    if (filters.fancyPrimaryColor) params.append("fancyPrimaryColor", filters.fancyPrimaryColor);
    if (filters.clarity) params.append("clarity", filters.clarity);
    if (filters.status && filters.status !== "All") params.append("availabilityStatus", filters.status);
    if (filters.search) params.append("search", filters.search);

    const response = await fetch(`${API_BASE_URL}/diamonds?${params.toString()}`, {
        method: "GET",
        credentials: "include",
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to fetch diamonds");
    }

    return response.json();
};

export const cancelDiamondImportApi = async (sessionId: string) => {
    const response = await fetch(`${API_BASE_URL}/diamonds/import/cancel/${sessionId}`, {
        method: "POST",
        credentials: "include",
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to cancel excel import");
    }

    return response.json();
};

export const getDiamondByIdApi = async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/diamonds/${id}`, {
        method: "GET",
        credentials: "include",
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to fetch diamond details");
    }

    return response.json();
};

export const updateDiamondApi = async (id: string, data: FormData) => {
    const response = await fetch(`${API_BASE_URL}/diamonds/${id}`, {
        method: "PUT",
        credentials: "include",
        body: data,
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to update diamond");
    }

    return response.json();
};

export const deleteDiamondApi = async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/diamonds/${id}`, {
        method: "DELETE",
        credentials: "include",
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to delete diamond");
    }

    return response.json();
};

export const updateDiamondStatusApi = async (id: string, status: string) => {
    const response = await fetch(`${API_BASE_URL}/diamonds/status/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ availabilityStatus: status }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to update diamond status");
    }

    return response.json();
};
