import { call, put, takeLatest, select } from "redux-saga/effects";
import type { SagaIterator } from "redux-saga";

import {
  listSavedSearchesRequest, listSavedSearchesSuccess, listSavedSearchesFailure,
  getSavedSearchByIdRequest, getSavedSearchByIdSuccess, getSavedSearchByIdFailure,
  createSavedSearchRequest, createSavedSearchSuccess, createSavedSearchFailure,
  updateSavedSearchRequest, updateSavedSearchSuccess, updateSavedSearchFailure,
  deleteSavedSearchRequest, deleteSavedSearchSuccess, deleteSavedSearchFailure,
} from "./savedsearchSlice";

import {
  listSavedSearchesApi,
  getSavedSearchByIdApi,
  createSavedSearchApi,
  updateSavedSearchApi,
  deleteSavedSearchApi
} from "../../services/savedsearch.api";

import toast from "react-hot-toast";

// Selector to get token from state
const selectToken = (state: any) => state.auth.token;

// LIST
function* handleListSavedSearches(action: ReturnType<typeof listSavedSearchesRequest>): SagaIterator {
  try {
    const token: string | undefined = yield select(selectToken);
    const response = yield call(listSavedSearchesApi, action.payload, token);
    yield put(listSavedSearchesSuccess({
      savedSearches: Array.isArray(response.data) ? response.data : [],
      total: response.pagination?.total || 0
    }));
  } catch (error: any) {
    yield put(listSavedSearchesFailure(error.message || "Failed to fetch saved searches"));
    toast.error(error.message || "Failed to fetch saved searches");
  }
}

// GET BY ID
function* handleGetSavedSearchById(action: ReturnType<typeof getSavedSearchByIdRequest>): SagaIterator {
  try {
    const token: string | undefined = yield select(selectToken);
    const response = yield call(getSavedSearchByIdApi, action.payload, token);
    yield put(getSavedSearchByIdSuccess(response.data));
  } catch (error: any) {
    yield put(getSavedSearchByIdFailure(error.message || "Failed to fetch saved search details"));
    toast.error(error.message || "Failed to fetch search details");
  }
}

// CREATE
function* handleCreateSavedSearch(action: ReturnType<typeof createSavedSearchRequest>): SagaIterator {
  try {
    const token: string | undefined = yield select(selectToken);
    const response = yield call(createSavedSearchApi, action.payload, token);
    yield put(createSavedSearchSuccess(response.data));
    // toast.success("Search saved successfully!");
  } catch (error: any) {
    yield put(createSavedSearchFailure(error.message || "Failed to create saved search"));
    toast.error(error.message || "Failed to save search");
  }
}

// UPDATE
function* handleUpdateSavedSearch(action: ReturnType<typeof updateSavedSearchRequest>): SagaIterator {
  try {
    const token: string | undefined = yield select(selectToken);
    const { id, data } = action.payload;
    const response = yield call(updateSavedSearchApi, id, data, token);
    yield put(updateSavedSearchSuccess(response.data));
    // toast.success("Filter updated successfully!");
  } catch (error: any) {
    yield put(updateSavedSearchFailure(error.message || "Failed to update saved search"));
    toast.error(error.message || "Failed to update search");
  }
}

// DELETE
function* handleDeleteSavedSearch(action: ReturnType<typeof deleteSavedSearchRequest>): SagaIterator {
  try {
    const token: string | undefined = yield select(selectToken);
    yield call(deleteSavedSearchApi, action.payload, token);
    yield put(deleteSavedSearchSuccess(action.payload));
    toast.success("Search deleted successfully!");
  } catch (error: any) {
    yield put(deleteSavedSearchFailure(error.message || "Failed to delete saved search"));
    toast.error(error.message || "Failed to delete search");
  }
}

export default function* savedSearchSaga() {
  yield takeLatest(listSavedSearchesRequest.type, handleListSavedSearches);
  yield takeLatest(getSavedSearchByIdRequest.type, handleGetSavedSearchById);
  yield takeLatest(createSavedSearchRequest.type, handleCreateSavedSearch);
  yield takeLatest(updateSavedSearchRequest.type, handleUpdateSavedSearch);
  yield takeLatest(deleteSavedSearchRequest.type, handleDeleteSavedSearch);
}
