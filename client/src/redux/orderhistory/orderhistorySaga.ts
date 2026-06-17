import { call, put, takeLatest, select } from "redux-saga/effects";
import { 
  fetchOrdersRequest, 
  fetchOrdersSuccess, 
  fetchOrdersFailure, 
  fetchOrderDetailsRequest, 
  fetchOrderDetailsSuccess, 
  fetchOrderDetailsFailure,
  raiseIssueRequest, 
  raiseIssueSuccess, 
  raiseIssueFailure 
} from "./orderhistorySlice";
import { fetchOrderHistoryApi, fetchOrderDetailsApi, raiseOrderIssueApi } from "../../services/orderhistory.api";
import { fetchUserDashboardRequest } from "../userDashboard/userDashboardSlice";
import toast from "react-hot-toast";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../store";

function* fetchOrdersSaga(action: PayloadAction<{ page?: number; limit?: number } | undefined>): Generator {
  try {
    const { page, limit } = action.payload || {};
    const token: any = yield select((state: RootState) => state.auth.token);
    const response: any = yield call(fetchOrderHistoryApi, page, limit, token);
    if (response.success) {
      yield put(fetchOrdersSuccess({ 
        orders: response.data, 
        pagination: response.pagination 
      }));
    } else {
      yield put(fetchOrdersFailure(response.message || "Failed to fetch orders"));
    }
  } catch (error: any) {
    yield put(fetchOrdersFailure(error.message || "Something went wrong"));
  }
}

function* fetchOrderDetailsSaga(action: PayloadAction<string>): Generator {
  try {
    const token: any = yield select((state: RootState) => state.auth.token);
    const response: any = yield call(fetchOrderDetailsApi, action.payload, token);
    if (response.success) {
      yield put(fetchOrderDetailsSuccess(response.data));
    } else {
      yield put(fetchOrderDetailsFailure(response.message || "Failed to fetch order details"));
    }
  } catch (error: any) {
    yield put(fetchOrderDetailsFailure(error.message || "Something went wrong"));
  }
}

function* raiseIssueSaga(action: PayloadAction<{ orderId: string; message: string }>): Generator {
  try {
    const { orderId, message } = action.payload;
    const token: any = yield select((state: RootState) => state.auth.token);
    const response: any = yield call(raiseOrderIssueApi, orderId, message, token);

    if (response.success) {
      yield put(raiseIssueSuccess(response.data));
      yield put(fetchOrderDetailsRequest(orderId));
      yield put(fetchUserDashboardRequest());
      toast.success(response.message || "Issue raised successfully!");
    } else {
      throw new Error(response.message || "Failed to raise issue");
    }
  } catch (error: any) {
    const errorMsg = error.message || "Something went wrong";
    yield put(raiseIssueFailure(errorMsg));
    toast.error(errorMsg);
  }
}

export default function* orderHistorySaga(): Generator {
  yield takeLatest(fetchOrdersRequest.type, fetchOrdersSaga);
  yield takeLatest(fetchOrderDetailsRequest.type, fetchOrderDetailsSaga);
  yield takeLatest(raiseIssueRequest.type, raiseIssueSaga);
}
