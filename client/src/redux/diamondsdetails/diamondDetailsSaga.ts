import { call, put, takeLatest } from "redux-saga/effects";
import type { SagaIterator } from "redux-saga";
import type { AxiosResponse } from "axios";
import { normalizeDiamond } from "../../utils/diamondNormalization";
import { getDiamondByIdApi } from "../../services/diamondfilter.api";
import {
  fetchDiamondDetailsRequest,
  fetchDiamondDetailsSuccess,
  fetchDiamondDetailsFailure,
} from "./diamondDetailsSlice";

function* handleFetchDiamondDetails(action: ReturnType<typeof fetchDiamondDetailsRequest>): SagaIterator {
  try {
    const response = yield call(getDiamondByIdApi, action.payload);
    if (response && response.data) {
      const rawData = response.data;
      const normalized = normalizeDiamond(rawData);

      yield put(fetchDiamondDetailsSuccess({
        ...normalized,
        shareMetadata: rawData.shareMetadata,
        comments: rawData.comments || rawData.shareMetadata?.description || ""
      }));  
    } else {
      yield put(fetchDiamondDetailsFailure("Diamond not found"));
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || "Failed to fetch diamond details";
    yield put(fetchDiamondDetailsFailure(errorMessage));
  }
}

export default function* diamondDetailsSaga() {
  yield takeLatest(fetchDiamondDetailsRequest.type, handleFetchDiamondDetails);
}
