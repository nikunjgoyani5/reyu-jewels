import { call, put, takeLatest, select, all } from "redux-saga/effects";
import {
  fetchRecentInquiriesRequest,
  fetchRecentInquiriesSuccess,
  fetchRecentInquiriesFailure,
  fetchInquiryDetailsRequest,
  fetchInquiryDetailsSuccess,
  fetchInquiryDetailsFailure,
} from "./recentinquirySlice";
import { fetchRecentInquiriesApi, fetchInquiryDetailsApi } from "../../services/recentinquiry.api";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../store";

function* fetchRecentInquiriesSaga(action: PayloadAction<{ page?: number; limit?: number } | undefined>): Generator<any, void, any> {
  try {
    const token: string | null = yield select((state: RootState) => state.auth.token);
    const response = yield call(fetchRecentInquiriesApi, action.payload, token);
    if (response.success) {
      yield put(fetchRecentInquiriesSuccess({
        recentInquiries: response.data,
        pagination: response.pagination
      }));
    } else {
      const errorMsg = response.message || "Failed to fetch recent inquiries";
      yield put(fetchRecentInquiriesFailure(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg)));
    }
  } catch (error: any) {
    yield put(fetchRecentInquiriesFailure(error.message || "Something went wrong"));
  }
}

function* fetchInquiryDetailsSaga(action: PayloadAction<string>): Generator<any, void, any> {
  try {
    const token: string | null = yield select((state: RootState) => state.auth.token);
    const response = yield call(fetchInquiryDetailsApi, action.payload, token);
    if (response.success) {
      yield put(fetchInquiryDetailsSuccess(response.data));
    } else {
      const errorMsg = response.message || "Failed to fetch inquiry details";
      yield put(fetchInquiryDetailsFailure(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg)));
    }
  } catch (error: any) {
    yield put(fetchInquiryDetailsFailure(error.message || "Something went wrong"));
  }
}

export default function* recentInquirySaga(): Generator<any, void, any> {
  yield all([
    takeLatest(fetchRecentInquiriesRequest.type, fetchRecentInquiriesSaga),
    takeLatest(fetchInquiryDetailsRequest.type, fetchInquiryDetailsSaga),
  ]);
}
