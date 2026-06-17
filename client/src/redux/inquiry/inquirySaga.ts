import { call, put, takeLatest, select } from "redux-saga/effects";
import type { PayloadAction } from "@reduxjs/toolkit";
import { getAllInquiriesApi, placeInquiryApi, getInquiryDetailsApi, updateInquiryItemStatusApi, updateInquiryStatusApi } from "../../services/inquiry.api";
import {
    fetchInquiriesRequest,
    fetchInquiriesSuccess,
    fetchInquiriesFailure,
    placeInquiryRequest,
    placeInquirySuccess,
    placeInquiryFailure,
    fetchInquiryDetailsRequest,
    fetchInquiryDetailsSuccess,
    fetchInquiryDetailsFailure,
    updateInquiryItemStatusRequest,
    updateInquiryItemStatusSuccess,
    updateInquiryItemStatusFailure,
    updateInquiryStatusRequest,
    updateInquiryStatusSuccess,
    updateInquiryStatusFailure,
} from "./inquirySlice";
import { fetchBasketRequest } from "../basket/basketSlice";
import { type RootState } from "../store";
import toast from "react-hot-toast";

function* handleFetchInquiries(action: PayloadAction<{ page: number; limit: number; filters?: any }>): any {
    try {
        const token = yield select((state: RootState) => state.auth.token);
        if (!token) {
            throw new Error("No authentication token found");
        }

        const { page, limit, filters } = action.payload;
        const response = yield call(getAllInquiriesApi, page, limit, filters);

        if (response.success) {
            const pagination = response.pagination || {};
            const totalItems = pagination.total || response.data?.length || 0;
            const currentPage = parseInt(pagination.page) || 1;
            const totalPages = pagination.pages || Math.ceil(totalItems / (parseInt(pagination.limit) || 10)) || 1;

            yield put(fetchInquiriesSuccess({
                data: response.data || [],
                totalInquiries: totalItems,
                currentPage,
                totalPages,
            }));
        } else {
            throw new Error(response.message || "Failed to fetch inquiries.");
        }
    } catch (error: any) {
        const message = error.message || "Something went wrong while fetching inquiries.";
        yield put(fetchInquiriesFailure(message));
        toast.error(message);
    }
}

function* handleFetchInquiryDetails(action: PayloadAction<string>): any {
    try {
        const response = yield call(getInquiryDetailsApi, action.payload);
        if (response.success) {
            yield put(fetchInquiryDetailsSuccess(response.data));
        } else {
            throw new Error(response.message || "Failed to fetch inquiry details");
        }
    } catch (error: any) {
        yield put(fetchInquiryDetailsFailure(error.message));
        toast.error(error.message);
    }
}

function* handlePlaceInquiry(action: PayloadAction<{ message?: string }>): any {
    try {
        const token = yield select((state: RootState) => state.auth.token);
        if (!token) throw new Error("No authentication token found");

        const response = yield call(placeInquiryApi, action.payload.message);

        if (response.success) {
            yield put(placeInquirySuccess());
            toast.success(response.message || "Inquiry placed successfully!");
            // Refresh basket to clear it in the UI (since backend clears it)
            yield put(fetchBasketRequest());
        } else {
            throw new Error(response.message || "Failed to place inquiry");
        }
    } catch (error: any) {
        const message = error.message || "Something went wrong while placing inquiry.";
        yield put(placeInquiryFailure(message));
        toast.error(message);
    }
}

function* handleUpdateInquiryItemStatus(action: PayloadAction<{ inquiryId: string; diamondId: string; status: string }>): any {
    try {
        const token = yield select((state: RootState) => state.auth.token);
        if (!token) throw new Error("No authentication token found");

        const { inquiryId, diamondId, status } = action.payload;
        const response = yield call(updateInquiryItemStatusApi, inquiryId, diamondId, status);

        if (response.success) {
            yield put(updateInquiryItemStatusSuccess());
            toast.success(response.message || "Item status updated successfully");
            // Refresh inquiry details to sync with backend
            yield put(fetchInquiryDetailsRequest(inquiryId));
        } else {
            throw new Error(response.message || "Failed to update item status");
        }
    } catch (error: any) {
        const message = error.message || "Something went wrong while updating item status.";
        yield put(updateInquiryItemStatusFailure(message));
        toast.error(message);
    }
}

function* handleUpdateInquiryStatus(action: PayloadAction<{ inquiryId: string; status: string }>): any {
    try {
        const token = yield select((state: RootState) => state.auth.token);
        if (!token) throw new Error("No authentication token found");

        const { inquiryId, status } = action.payload;
        const response = yield call(updateInquiryStatusApi, inquiryId, status);

        if (response.success) {
            yield put(updateInquiryStatusSuccess());
            toast.success(response.message || "Inquiry status updated successfully");
            // Refresh inquiry details to sync with backend
            yield put(fetchInquiryDetailsRequest(inquiryId));
        } else {
            throw new Error(response.message || "Failed to update inquiry status");
        }
    } catch (error: any) {
        const message = error.message || "Something went wrong while updating inquiry status.";
        yield put(updateInquiryStatusFailure(message));
        toast.error(message);
    }
}

export default function* inquirySaga() {
    yield takeLatest(fetchInquiriesRequest.type, handleFetchInquiries);
    yield takeLatest(placeInquiryRequest.type, handlePlaceInquiry);
    yield takeLatest(fetchInquiryDetailsRequest.type, handleFetchInquiryDetails);
    yield takeLatest(updateInquiryItemStatusRequest.type, handleUpdateInquiryItemStatus);
    yield takeLatest(updateInquiryStatusRequest.type, handleUpdateInquiryStatus);
}
