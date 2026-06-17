import { call, put, takeLatest, select } from "redux-saga/effects";
import {
    fetchProfileRequest,
    fetchProfileSuccess,
    fetchProfileFailure,
    updateProfileRequest,
    updateProfileSuccess,
    updateProfileFailure,
} from "./adminProfileSlice";
import { fetchAdminProfileApi, updateAdminProfileApi } from "../../services/profile.api";
import { type RootState } from "../store";
import toast from "react-hot-toast";

function* handleFetchProfile(): any {
    try {
        const token = yield select((state: RootState) => state.auth.token);
        if (!token) {
            throw new Error("No authentication token found");
        }
        const response = yield call(fetchAdminProfileApi);

        // Fallback logic incase it's wrapped in `data` or `user` property
        const profile = response?.data || response?.user || response;

        yield put(fetchProfileSuccess(profile));
        
    } catch (error: any) {
        yield put(fetchProfileFailure(error.message || "Something went wrong"));
    }
}

function* handleUpdateProfile(action: ReturnType<typeof updateProfileRequest>): any {
  try {
    const response = yield call(updateAdminProfileApi, action.payload);

    const profile = response?.data || response?.user || response;
    const message = response?.message || "Profile updated successfully";

    yield put(updateProfileSuccess(profile));
    toast.success(message);  // ✅ after put, with fallback message

  } catch (error: any) {
    const message = error?.response?.data?.message || error?.message || "Failed to update profile";
    yield put(updateProfileFailure(message));
    toast.error(message);    // ✅ also toast the error
  }
}

export default function* adminProfileSaga() {
    yield takeLatest(fetchProfileRequest.type, handleFetchProfile);
    yield takeLatest(updateProfileRequest.type, handleUpdateProfile);
}
