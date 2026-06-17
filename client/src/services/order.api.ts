// import { useSelector } from "react-redux";
// import type { RootState } from "../redux/store";
import { API_BASE_URL } from "./baseurl";


export const placeOrderFromInquiryApi = async (inquiryId: string, items: { diamondId: string; quantity: number }[]) => {
    // const {token} = useSelector((state: RootState) => state.auth)
    const response = await fetch(`${API_BASE_URL}/admin/orders/from-inquiry`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            // Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
            inquiryId,
            selectedItems: items,
        }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to place order from inquiry");
    }

    return response.json();
};

export const fetchAllOrdersApi = async (page: number = 1, limit: number = 10, filters: any = {}) => {
    const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
    });
    // const {token} = useSelector((state: RootState) => state.auth)

    if (filters.minAmount) params.append("minAmount", filters.minAmount.toString());
    if (filters.maxAmount) params.append("maxAmount", filters.maxAmount.toString());
    if (filters.startDate) params.append("startDate", filters.startDate);
    if (filters.endDate) params.append("endDate", filters.endDate);
    if (filters.minDiamonds) params.append("minDiamonds", filters.minDiamonds.toString());
    if (filters.maxDiamonds) params.append("maxDiamonds", filters.maxDiamonds.toString());
    if (filters.search) params.append("search", filters.search);

     const response = await fetch(`${API_BASE_URL}/admin/orders?${params.toString()}`, {
    method: "GET",
    credentials: "include", 
    //  headers: {
    //         "Content-Type": "application/json",
    //         Authorization: `Bearer ${token}`
    //     },  // ✅ same as withCredentials: true
  });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to fetch orders");
    }

    return response.json();
};

export const uploadInvoiceApi = async (orderId: string, file: File) => {
    const formData = new FormData();
    formData.append("invoice", file);

    const response = await fetch(`${API_BASE_URL}/admin/orders/${orderId}/invoice`, {
        method: "POST",
        credentials: "include",
        body: formData,
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to upload invoice");
    }

    return response.json();
};

export const updateInvoiceApi = async (orderId: string, file: File) => {
    const formData = new FormData();
    formData.append("invoice", file);

    const response = await fetch(`${API_BASE_URL}/admin/orders/${orderId}/invoice`, {
        method: "PUT",
        credentials: "include",
        body: formData,
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to update invoice");
    }

    return response.json();
};

export const getOrderDetailsApi = async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/admin/orders/${id}`, {
        method: "GET",
        credentials: "include",
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to fetch order details");
    }

    return response.json();
};

export const updateOrderStatusApi = async (orderId: string, status: string) => {
    let endpoint = `${API_BASE_URL}/admin/orders/${orderId}/status`;
    if (status === "Confirmed") {
        endpoint = `${API_BASE_URL}/admin/orders/${orderId}/resolve`;
    } else if (status === "Cancelled") {
        endpoint = `${API_BASE_URL}/admin/orders/${orderId}/cancel`;
    }

    const response = await fetch(endpoint, {
        method: "PATCH",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to update order status");
    }

    return response.json();
};
