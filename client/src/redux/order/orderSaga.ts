import { call, put, takeLatest } from "redux-saga/effects";
import type { PayloadAction } from "@reduxjs/toolkit";
import { fetchAllOrdersApi, getOrderDetailsApi, placeOrderFromInquiryApi, updateInvoiceApi, uploadInvoiceApi, updateOrderStatusApi } from "../../services/order.api";
import {
    placeOrderRequest,
    placeOrderSuccess,
    placeOrderFailure,
    fetchOrdersRequest,
    fetchOrdersSuccess,
    fetchOrdersFailure,
    uploadInvoiceRequest,
    uploadInvoiceSuccess,
    uploadInvoiceFailure,
    updateInvoiceRequest,
    updateInvoiceSuccess,
    updateInvoiceFailure,
    fetchOrderDetailsRequest,
    fetchOrderDetailsSuccess,
    fetchOrderDetailsFailure,
    clearSelectedOrder,
    updateOrderStatusRequest,
    updateOrderStatusSuccess,
    updateOrderStatusFailure,
} from "./orderSlice";
import toast from "react-hot-toast";

function* handlePlaceOrder(
    action: PayloadAction<{ inquiryId: string; items: { diamondId: string; quantity: number }[] }>
): any {
    try {
        const { inquiryId, items } = action.payload;
        const response = yield call(placeOrderFromInquiryApi, inquiryId, items);

        if (response.success) {
            yield put(placeOrderSuccess());
            toast.success(response.message || "Order placed successfully!");
        } else {
            throw new Error(response.message || "Failed to place order");
        }
    } catch (error: any) {
        const message = error.message || "Something went wrong while placing order.";
        yield put(placeOrderFailure(message));
        toast.error(message);
    }
}

function* handleFetchOrders(action: PayloadAction<{ page: number; limit: number; filters?: any }>): any {
    try {
        const { page, limit, filters } = action.payload;
        const response = yield call(fetchAllOrdersApi, page, limit, filters);

        if (response.success) {
            const pagination = response.pagination || {};
            yield put(fetchOrdersSuccess({
                orders: Array.isArray(response.data) ? response.data : (response.data?.orders || []),
                totalOrders: pagination.total ?? pagination.totalOrders ?? 0,
                totalPages: pagination.pages ?? pagination.totalPages ?? 1,
                currentPage: Number(pagination.page || pagination.currentPage || 1),
                stats: response.data?.stats || null,
            }));
        } else {
            throw new Error(response.message || "Failed to fetch orders");
        }
    } catch (error: any) {
        const message = error.message || "Something went wrong while fetching orders.";
        yield put(fetchOrdersFailure(message));
        toast.error(message);
    }
}

function* handleUploadInvoice(action: PayloadAction<{ orderId: string; file: File }>): any {
    try {
        const { orderId, file } = action.payload;
        const response = yield call(uploadInvoiceApi, orderId, file);

        if (response.success) {
            yield put(uploadInvoiceSuccess(response.data));
            toast.success(response.message || "Invoice uploaded successfully!");
        } else {
            throw new Error(response.message || "Failed to upload invoice");
        }
    } catch (error: any) {
        const message = error.message || "Something went wrong while uploading invoice.";
        yield put(uploadInvoiceFailure(message));
        toast.error(message);
    }
}

function* handleUpdateInvoice(action: PayloadAction<{ orderId: string; file: File }>): any {
    try {
        const { orderId, file } = action.payload;
        const response = yield call(updateInvoiceApi, orderId, file);

        if (response.success) {
            yield put(updateInvoiceSuccess(response.data));
            toast.success(response.message || "Invoice updated successfully!");
        } else {
            throw new Error(response.message || "Failed to update invoice");
        }
    } catch (error: any) {
        const message = error.message || "Something went wrong while updating invoice.";
        yield put(updateInvoiceFailure(message));
        toast.error(message);
    }
}

function* handleFetchOrderDetails(action: PayloadAction<string>): any {
    try {
        const response = yield call(getOrderDetailsApi, action.payload);
        if (response.success) {
            yield put(fetchOrderDetailsSuccess(response.data));
        } else {
            throw new Error(response.message || "Failed to fetch order details");
        }
    } catch (error: any) {
        const message = error.message || "Something went wrong while fetching order details.";
        yield put(fetchOrderDetailsFailure(message));
        toast.error(message);
    }
}

function* handleUpdateOrderStatus(action: PayloadAction<{ orderId: string; status: string }>): any {
    try {
        const { orderId, status } = action.payload;
        const response = yield call(updateOrderStatusApi, orderId, status);

        if (response.success) {
            yield put(updateOrderStatusSuccess(response.data));
            yield put(fetchOrderDetailsRequest(orderId));
            toast.success(response.message || `Order status updated to ${status}`);
        } else {
            throw new Error(response.message || "Failed to update order status");
        }
    } catch (error: any) {
        const message = error.message || "Something went wrong while updating order status.";
        yield put(updateOrderStatusFailure(message));
        toast.error(message);
    }
}

export default function* orderSaga() {
    yield takeLatest(placeOrderRequest.type, handlePlaceOrder);
    yield takeLatest(fetchOrdersRequest.type, handleFetchOrders);
    yield takeLatest(uploadInvoiceRequest.type, handleUploadInvoice);
    yield takeLatest(updateInvoiceRequest.type, handleUpdateInvoice);
    yield takeLatest(fetchOrderDetailsRequest.type, handleFetchOrderDetails);
    yield takeLatest(updateOrderStatusRequest.type, handleUpdateOrderStatus);
}
