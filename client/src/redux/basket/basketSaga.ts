import { call, put, takeLatest, select } from "redux-saga/effects";
import type { PayloadAction } from "@reduxjs/toolkit";
import { type RootState } from "../store";
import toast from "react-hot-toast";

import {
    fetchBasketRequest,
    fetchBasketSuccess,
    fetchBasketFailure,

    addToBasketRequest,
    addToBasketSuccess,
    addToBasketFailure,

    removeFromBasketRequest,
    removeFromBasketSuccess,
    removeFromBasketFailure,

    clearBasketRequest,
    clearBasketSuccess,
    clearBasketFailure,

    fetchRecommendationsRequest,
    fetchRecommendationsSuccess,
    fetchRecommendationsFailure,
    updateItemQuantityLocal,
    decreaseItemQuantityLocal,
} from "./basketSlice";

import {
    fetchBasketApi,
    addToBasketApi,
    removeFromBasketApi,
    clearBasketApi,
    getRecommendationsApi,
    updateQuantityApi,
} from "../../services/basket.api";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function* getToken(): any {
    const token = yield select((state: RootState) => state.auth.token);
    if (!token) throw new Error("No authentication token found");
    return token;
}

// ─── Fetch Basket ─────────────────────────────────────────────────────────────

function* handleFetchBasket(): any {
    try {
        const token = yield call(getToken);
        const response = yield call(fetchBasketApi);

        if (response.success) {
            yield put(fetchBasketSuccess({
                basketId:response.data?.basketId || null,
                items: response.data?.items || [],
                totalPrice: response.data?.totalPrice || 0,
            }));
            yield put(fetchRecommendationsRequest());
        } else {
            throw new Error(response.message || "Failed to fetch basket");
        }
    } catch (error: any) {
        const message = error.message || "Something went wrong while fetching basket.";
        yield put(fetchBasketFailure(message));
        toast.error(message);
    }
}

// ─── Add to Basket ────────────────────────────────────────────────────────────

function* handleAddToBasket(action: PayloadAction<{ diamondId: string }>): any {
    try {
        const token = yield call(getToken);
        const response = yield call(addToBasketApi, action.payload);

        if (response.success) {
            yield put(addToBasketSuccess());
            toast.success(response.message || "Item added to basket!");
            // Re-fetch basket and recommendations to get updated data
            yield put(fetchBasketRequest());
            yield put(fetchRecommendationsRequest());
        } else {
            throw new Error(response.message || "Failed to add item to basket");
        }
    } catch (error: any) {
        const message = error.message || "Something went wrong while adding to basket.";
        yield put(addToBasketFailure(message));
        toast.error(message);
    }
}

// ─── Remove from Basket ───────────────────────────────────────────────────────

function* handleRemoveFromBasket(action: PayloadAction<string>): any {
    try {
        const token = yield call(getToken);
        const response = yield call(removeFromBasketApi, action.payload);

        if (response.success) {
            yield put(removeFromBasketSuccess());
            toast.success(response.message || "Item removed from basket!");
            // Re-fetch basket and recommendations to get updated data
            yield put(fetchBasketRequest());
            yield put(fetchRecommendationsRequest());
        } else {
            throw new Error(response.message || "Failed to remove item from basket");
        }
    } catch (error: any) {
        const message = error.message || "Something went wrong while removing from basket.";
        yield put(removeFromBasketFailure(message));
        toast.error(message);
    }
}

// ─── Clear Basket ─────────────────────────────────────────────────────────────

function* handleClearBasket(): any {
    try {
        const token = yield call(getToken);
        const response = yield call(clearBasketApi);

        if (response.success) {
            yield put(clearBasketSuccess());
            toast.success(response.message || "Basket cleared!");
            yield put(fetchRecommendationsRequest());
        } else {
            throw new Error(response.message || "Failed to clear basket");
        }
    } catch (error: any) {
        const message = error.message || "Something went wrong while clearing basket.";
        yield put(clearBasketFailure(message));
        toast.error(message);
    }
}

// ─── Fetch Recommendations ───────────────────────────────────────────────────

function* handleFetchRecommendations(): any {
    try {
        const token = yield call(getToken);
        const response = yield call(getRecommendationsApi);

        if (response.success) {
            yield put(fetchRecommendationsSuccess(response.data || []));
        } else {
            throw new Error(response.message || "Failed to fetch recommendations");
        }
    } catch (error: any) {
        const message = error.message || "Something went wrong while fetching recommendations.";
        yield put(fetchRecommendationsFailure(message));
    }
}

function* handleUpdateQuantityLocal(action: PayloadAction<{ diamondId: string }>): any {
    try {
        const { diamondId } = action.payload;
        const response = yield call(updateQuantityApi, { diamondId, action: "increase" });
        if (!response.success) {
            // If API fails, re-fetch basket to revert to server state
            yield put(fetchBasketRequest());
        }
    } catch (error: any) {
        // Revert optimistic update by re-fetching
        yield put(fetchBasketRequest());
    }
}

function* handleDecreaseQuantityLocal(action: PayloadAction<{ diamondId: string }>): any {
    try {
        const { diamondId } = action.payload;
        const response = yield call(updateQuantityApi, { diamondId, action: "decrease" });
        if (!response.success) {
            yield put(fetchBasketRequest());
        }
    } catch (error: any) {
        yield put(fetchBasketRequest());
    }
}

// ─── Root Basket Saga ────────────────────────────────────────────────────────

export default function* basketSaga() {
    yield takeLatest(fetchBasketRequest.type, handleFetchBasket);
    yield takeLatest(addToBasketRequest.type, handleAddToBasket);
    yield takeLatest(removeFromBasketRequest.type, handleRemoveFromBasket);
    yield takeLatest(clearBasketRequest.type, handleClearBasket);
    yield takeLatest(fetchRecommendationsRequest.type, handleFetchRecommendations);
    yield takeLatest(updateItemQuantityLocal.type, handleUpdateQuantityLocal);
    yield takeLatest(decreaseItemQuantityLocal.type, handleDecreaseQuantityLocal);
}
