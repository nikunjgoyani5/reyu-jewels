import { call, put, takeLatest } from "redux-saga/effects";
import type { PayloadAction } from "@reduxjs/toolkit";
import { fetchDashboardRequest, fetchDashboardSuccess, fetchDashboardFailure } from "./dashboardSlice";
import { fetchDashboardDataApi } from "../../services/dashboard.api";

function* handleFetchDashboard(action: PayloadAction<{ startDate?: string; endDate?: string } | undefined>): any {
    try {
        const { startDate, endDate } = action.payload || {};
        const response = yield call(fetchDashboardDataApi, startDate, endDate);
        if (response.success) {
            yield put(fetchDashboardSuccess(response.data));
        } else {
            throw new Error(response.message || "Failed to fetch dashboard data");
        }
    } catch (error: any) {
        yield put(fetchDashboardFailure(error.message));
    }
}

export default function* dashboardSaga() {
    yield takeLatest(fetchDashboardRequest.type, handleFetchDashboard);
}
