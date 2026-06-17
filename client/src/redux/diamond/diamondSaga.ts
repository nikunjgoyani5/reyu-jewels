import { call, put, takeLatest, select } from "redux-saga/effects";
import {
    addDiamondRequest,
    addDiamondSuccess,
    addDiamondFailure,
    importExcelRequest,
    importExcelSuccess,
    importExcelFailure,
    fetchPreviewChunkRequest,
    fetchPreviewChunkSuccess,
    fetchPreviewChunkFailure,
    confirmImportRequest,
    confirmImportSuccess,
    confirmImportFailure,
    cancelImportRequest,
    cancelImportSuccess,
    cancelImportFailure,
    fetchDiamondsRequest,
    fetchDiamondsSuccess,
    fetchDiamondsFailure,
    fetchDiamondDetailsRequest,
    fetchDiamondDetailsSuccess,
    fetchDiamondDetailsFailure,
    updateDiamondRequest,
    updateDiamondSuccess,
    updateDiamondFailure,
    deleteDiamondRequest,
    deleteDiamondSuccess,
    deleteDiamondFailure,
    updateDiamondStatusRequest,
    updateDiamondStatusSuccess,
    updateDiamondStatusFailure,
} from "./diamondSlice";
import { addDiamondApi, importDiamondExcelApi, fetchDiamondPreviewApi, confirmDiamondImportApi, fetchAllDiamondsApi, cancelDiamondImportApi, getDiamondByIdApi, updateDiamondApi, deleteDiamondApi, updateDiamondStatusApi } from "../../services/diamond.api";
import { fetchInquiriesRequest, fetchInquiryDetailsRequest } from "../inquiry/inquirySlice";
import { fetchOrderDetailsRequest } from "../order/orderSlice";
import { type RootState } from "../store";
import toast from "react-hot-toast";

function* handleAddDiamond(action: ReturnType<typeof addDiamondRequest>): any {
    try {
        const token = yield select((state: RootState) => state.auth.token);
        if (!token) {
            throw new Error("No authentication token found");
        }

        const response = yield call(addDiamondApi, action.payload);

        yield put(addDiamondSuccess());
        toast.success(response?.message || "Diamond added successfully");
    } catch (error: any) {
        const message = error.message || "Failed to add diamond";
        yield put(addDiamondFailure(message));
        toast.error(message);
    }
}

function* handleImportExcel(action: ReturnType<typeof importExcelRequest>): any {
    try {
        const token = yield select((state: RootState) => state.auth.token);
        if (!token) {
            throw new Error("No authentication token found");
        }

        // 1. Upload file and get session ID
        const uploadResponse = yield call(importDiamondExcelApi, action.payload);
        const data = uploadResponse?.data;
        const sessionId = data?._id;
        const totalRecords = data?.totalRecords || 0;
        const processedRecords = data?.processedRecords || 0;
        const failedRecords = data?.failedRecords || 0;

        if (!sessionId) {
            throw new Error("No import session ID returned from server.");
        }

        // 3. Dispatch initialization properties to Redux
        yield put(importExcelSuccess({ sessionId, totalRecords, processedRecords, failedRecords }));

        // 4. Immediately trigger fetching the first chunk
        yield put(fetchPreviewChunkRequest({ sessionId, page: 1, limit: 200 }));
    } catch (error: any) {
        const message = error.message || "Failed to initialize excel import";
        const details = error.details || null;
        yield put(importExcelFailure({ message, details }));
        toast.error(message);
    }
}

function* handleFetchPreviewChunk(action: ReturnType<typeof fetchPreviewChunkRequest>): any {
    try {
        const token = yield select((state: RootState) => state.auth.token);
        if (!token) {
            throw new Error("No authentication token found");
        }

        const { sessionId, page, limit } = action.payload;
        const previewResponse = yield call(fetchDiamondPreviewApi, sessionId, page, limit);
        const previewRows = previewResponse?.data || [];

        yield put(fetchPreviewChunkSuccess({ previewData: previewRows }));

        // Only toast on the first chunk so we don't spam them on scrolling
        if (page === 1) {
            toast.success(previewResponse?.message || "Excel preview loaded successfully");
        }
    } catch (error: any) {
        const message = error.message || "Failed to fetch preview data chunk";
        yield put(fetchPreviewChunkFailure(message));
        if (action.payload.page === 1) toast.error(message);
    }
}

function* handleConfirmImport(action: ReturnType<typeof confirmImportRequest>): any {
    try {
        const token = yield select((state: RootState) => state.auth.token);
        if (!token) {
            throw new Error("No authentication token found");
        }

        const sessionId = action.payload;
        const response = yield call(confirmDiamondImportApi, sessionId);

        yield put(confirmImportSuccess());
        toast.success(response?.message || "Diamonds imported successfully!");

        // Refresh catalog implicitly post-upload
        yield put(fetchDiamondsRequest());
    } catch (error: any) {
        const message = error.message || "Failed to confirm excel import";
        yield put(confirmImportFailure(message));
        toast.error(message);
    }
}

function* handleCancelImport(action: ReturnType<typeof cancelImportRequest>): any {
    try {
        const token = yield select((state: RootState) => state.auth.token);
        if (!token) {
            throw new Error("No authentication token found");
        }

        const sessionId = action.payload;
        const response = yield call(cancelDiamondImportApi, sessionId);

        yield put(cancelImportSuccess());
        toast.success(response?.message || "Import cancelled successfully");
    } catch (error: any) {
        const message = error.message || "Failed to cancel excel import";
        yield put(cancelImportFailure(message));
        toast.error(message);
    }
}

function* handleFetchDiamonds(action: ReturnType<typeof fetchDiamondsRequest>): any {
    try {
        const token = yield select((state: RootState) => state.auth.token);
        if (!token) throw new Error("No authentication token found");

        const { page = 1, limit = 10, filters = {} } = action.payload || {};
        const response = yield call(fetchAllDiamondsApi, page, limit, filters);

        yield put(fetchDiamondsSuccess({
            diamonds: response?.data || [],
            pagination: response?.pagination || null
        }));
    } catch (error: any) {
        const message = error.message || "Failed to fetch diamonds catalog";
        yield put(fetchDiamondsFailure(message));
    }
}

function* handleFetchDiamondDetails(action: ReturnType<typeof fetchDiamondDetailsRequest>): any {
    try {
        // const token = yield select((state: RootState) => state.auth.token);
        // if (!token) throw new Error("No authentication token found");

        const response = yield call(getDiamondByIdApi, action.payload);
        yield put(fetchDiamondDetailsSuccess(response?.data || null));
    } catch (error: any) {
        const message = error.message || "Failed to fetch diamond details";
        yield put(fetchDiamondDetailsFailure(message));
        // toast.error(message);
    }
}

function* handleUpdateDiamond(action: ReturnType<typeof updateDiamondRequest>): any {
    try {
        const token = yield select((state: RootState) => state.auth.token);
        if (!token) throw new Error("No authentication token found");

        const { id, data } = action.payload;
        const response = yield call(updateDiamondApi, id, data);

        yield put(updateDiamondSuccess());
        toast.success(response?.message || "Diamond updated successfully");

        // Refresh catalog implicitly post-update
        yield put(fetchDiamondsRequest());
    } catch (error: any) {
        const message = error.message || "Failed to update diamond";
        yield put(updateDiamondFailure(message));
        toast.error(message);
    }
}

function* handleDeleteDiamond(action: ReturnType<typeof deleteDiamondRequest>): any {
    try {
        const token = yield select((state: RootState) => state.auth.token);
        if (!token) throw new Error("No authentication token found");

        const id = action.payload;
        const response = yield call(deleteDiamondApi, id);

        yield put(deleteDiamondSuccess());
        toast.success(response?.message || "Diamond deleted successfully");

        // Refresh catalog implicitly post-delete
        yield put(fetchDiamondsRequest());
    } catch (error: any) {
        const message = error.message || "Failed to delete diamond";
        yield put(deleteDiamondFailure(message));
        toast.error(message);
    }
}

function* handleUpdateDiamondStatus(action: ReturnType<typeof updateDiamondStatusRequest>): any {
    try {
        const token = yield select((state: RootState) => state.auth.token);
        if (!token) throw new Error("No authentication token found");

        const { id, status } = action.payload;
        const response = yield call(updateDiamondStatusApi, id, status);

        yield put(updateDiamondStatusSuccess());
        toast.success(response?.message || "Diamond status updated successfully");

        // Refresh catalog implicitly post-update
        const pagination = yield select((state: RootState) => state.diamond.pagination);
        yield put(fetchDiamondsRequest({ page: pagination?.page || 1, limit: pagination?.limit || 10 }));

        // Refresh inquiries if we are on the inquiry page
        const inquiryState = yield select((state: RootState) => state.inquiry);
        if (inquiryState && inquiryState.inquiries.length > 0) {
            yield put(fetchInquiriesRequest({ 
                page: inquiryState.currentPage || 1, 
                limit: inquiryState.limit || 10 
            }));
        }
        
        // Refresh specific inquiry details if one is selected
        if (inquiryState && inquiryState.selectedInquiry) {
            const inqId = inquiryState.selectedInquiry._id || inquiryState.selectedInquiry.id;
            if (inqId) yield put(fetchInquiryDetailsRequest(inqId));
        }

        // Refresh specific order details if one is selected
        const orderState = yield select((state: RootState) => state.order);
        if (orderState && orderState.selectedOrder) {
            const ordId = orderState.selectedOrder._id || orderState.selectedOrder.id || orderState.selectedOrder.orderId;
            if (ordId) yield put(fetchOrderDetailsRequest(ordId));
        }
    } catch (error: any) {
        const message = error.message || "Failed to update diamond status";
        yield put(updateDiamondStatusFailure(message));
        toast.error(message);
    }
}

export default function* diamondSaga() {
    yield takeLatest(addDiamondRequest.type, handleAddDiamond);
    yield takeLatest(importExcelRequest.type, handleImportExcel);
    yield takeLatest(fetchPreviewChunkRequest.type, handleFetchPreviewChunk);
    yield takeLatest(confirmImportRequest.type, handleConfirmImport);
    yield takeLatest(cancelImportRequest.type, handleCancelImport);
    yield takeLatest(fetchDiamondsRequest.type, handleFetchDiamonds);
    yield takeLatest(fetchDiamondDetailsRequest.type, handleFetchDiamondDetails);
    yield takeLatest(updateDiamondRequest.type, handleUpdateDiamond);
    yield takeLatest(deleteDiamondRequest.type, handleDeleteDiamond);
    yield takeLatest(updateDiamondStatusRequest.type, handleUpdateDiamondStatus);
}
