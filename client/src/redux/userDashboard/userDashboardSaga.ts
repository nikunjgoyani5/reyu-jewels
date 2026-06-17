import { call, put, takeLatest } from "redux-saga/effects";
import {
    fetchUserDashboardRequest,
    fetchUserDashboardSuccess,
    fetchUserDashboardFailure,
    deleteSavedSearchRequest,
    deleteSavedSearchSuccess,
    deleteSavedSearchFailure
} from "./userDashboardSlice";
import { fetchUserDashboardDataApi, deleteSavedSearchApi } from "../../services/userDashboard.api";

function* handleFetchUserDashboard(): any {
    try {
        const response = yield call(fetchUserDashboardDataApi);
        if (response.success) {
            yield put(fetchUserDashboardSuccess(response.data));
        } else {
            throw new Error(response.message || "Failed to fetch user dashboard data");
        }
    } catch (error: any) {
        yield put(fetchUserDashboardFailure(error.message));
    }
}

function* handleDeleteSavedSearch(action: { type: string; payload: string }): any {
    try {
        const response = yield call(deleteSavedSearchApi, action.payload);
        if (response.success) {
            yield put(deleteSavedSearchSuccess(action.payload));
        } else {
            throw new Error(response.message || "Failed to delete saved search");
        }
    } catch (error: any) {
        yield put(deleteSavedSearchFailure(error.message));
    }
}

export default function* userDashboardSaga() {
    yield takeLatest(fetchUserDashboardRequest.type, handleFetchUserDashboard);
    yield takeLatest(deleteSavedSearchRequest.type, handleDeleteSavedSearch);
}
