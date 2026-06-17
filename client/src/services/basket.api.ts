import { API_BASE_URL } from "./baseurl";

// ─── Get auth token from Redux store (will be passed from saga) ───────────────

// ─── Fetch basket ─────────────────────────────────────────────────────────────

export const fetchBasketApi = async () => {
    const response = await fetch(`${API_BASE_URL}/inquiry-basket`, {
        method: "GET",
        credentials: "include",
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to fetch basket");
    }

    return response.json();
};

// ─── Add item to basket ───────────────────────────────────────────────────────

export const addToBasketApi = async (data: { diamondId: string; quantity?: number }) => {
    const response = await fetch(`${API_BASE_URL}/inquiry-basket`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to add item to basket");
    }

    return response.json();
};

// ─── Remove item from basket ──────────────────────────────────────────────────

export const removeFromBasketApi = async (diamondId: string) => {
    const response = await fetch(`${API_BASE_URL}/inquiry-basket/${diamondId}`, {
        method: "DELETE",
        credentials: "include",
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to remove item from basket");
    }

    return response.json();
};

// ─── Clear entire basket ─────────────────────────────────────────────────────

export const clearBasketApi = async () => {
    const response = await fetch(`${API_BASE_URL}/inquiry-basket/clear`, {
        method: "DELETE",
        credentials: "include",
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to clear basket");
    }

    return response.json();
};

// ─── Get recommendations ─────────────────────────────────────────────────────

export const getRecommendationsApi = async () => {
    const response = await fetch(`${API_BASE_URL}/inquiry-basket/recommendations`, {
        method: "GET",
        credentials: "include",
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to fetch recommendations");
    }

    return response.json();
};

// ─── Update quantity (increase/decrease) ─────────────────────────────────────

export const updateQuantityApi = async (data: { diamondId: string; action: "increase" | "decrease" }) => {
    const response = await fetch(`${API_BASE_URL}/inquiry-basket/quantity`, {
        method: "PATCH",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to update quantity");
    }

    return response.json();
};
