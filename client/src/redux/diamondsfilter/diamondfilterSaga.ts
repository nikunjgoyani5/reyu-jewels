import { call, put, takeLatest } from "redux-saga/effects";
import type { SagaIterator } from "redux-saga";
import type { AxiosResponse } from "axios";

import { fetchFilterConfigRequest, fetchFilterConfigSuccess, fetchFilterConfigFailure, fetchDiamondsRequest, fetchDiamondsSuccess, fetchDiamondsFailure } from "./diamondfilterSlice";
import { getDiamondFilterConfigApi, getDiamondsApi } from "../../services/diamondfilter.api";
import { normalizeDiamond } from "../../utils/diamondNormalization";

// FETCH FILTER CONFIG
function* handleFetchFilterConfig(): SagaIterator {
  try {
    const response = yield call(getDiamondFilterConfigApi);
    if (response && response.data) {
      const rawConfig = response.data;
      const normalizedConfig: any = {};
      
      // Basic normalization of keys
      Object.keys(rawConfig).forEach(key => {
        const value = rawConfig[key];
        const lowerKey = key.toLowerCase();
        
        // Map common variations to standard keys
        normalizedConfig[key] = value;
        if (lowerKey === "fancy_color" || lowerKey === "fancyprimarycolor") normalizedConfig.fancyColor = value;
        if (lowerKey === "fancy_secondary_color") normalizedConfig.fancySecondaryColor = value;
        if (lowerKey === "growth_type") normalizedConfig.growthType = value;
        if (lowerKey === "availability_status") normalizedConfig.availabilityStatus = value;
        if (lowerKey === "black_inclusion") normalizedConfig.blackInclusion = value;
        if (lowerKey === "stone_type") normalizedConfig.stoneType = value;
        if (lowerKey === "fluor_intensity" || lowerKey === "fluorescence") normalizedConfig.fluorescence = value;
      });

      yield put(fetchFilterConfigSuccess(normalizedConfig));
    } else {
      yield put(fetchFilterConfigFailure("Invalid response format"));
    }
  } catch (error: any) {
    const errorMessage = error.message || "Failed to fetch filter config. Please try again.";
    yield put(fetchFilterConfigFailure(errorMessage));
  }
}

// Normalization helper moved to src/utils/diamondNormalization.ts

// FETCH DIAMONDS
function* handleFetchDiamonds(action: ReturnType<typeof fetchDiamondsRequest>): SagaIterator {
  try {
    const resData = yield call(getDiamondsApi, action.payload);
    
    // 1. Extract diamonds array
    let diamonds = [];
    if (resData.data && Array.isArray(resData.data.diamonds)) {
      diamonds = resData.data.diamonds;
    } else if (resData.data && Array.isArray(resData.data)) {
      diamonds = resData.data;
    } else if (Array.isArray(resData.diamonds)) {
      diamonds = resData.diamonds;
    } else if (Array.isArray(resData)) {
      diamonds = resData;
    }

    // 2. Extract pagination/meta info
    const meta = resData.pagination || resData.meta || {};

    // 3. Extract total count
    const total = resData.total ?? resData.data?.total ?? meta.total ?? diamonds.length;

    // 4. Set pagination defaults
    const page = Number(meta.page) || 1;
    const limit = Number(meta.limit) || 10;
    const totalPages = Number(meta.totalPages) || Math.ceil(total / limit) || 1;

    yield put(
      fetchDiamondsSuccess({
        diamonds: diamonds.map((d: any, idx: number) => {
          const normalized = normalizeDiamond(d);
          return normalized;
        }),
        total,
        pagination: {
          page,
          limit,
          totalPages,
          hasNext: meta.hasNext ?? (page < totalPages),
          hasPrev: meta.hasPrev ?? (page > 1),
        },
      })
    );
  } catch (error: any) {
    const errorMessage = error.message || "Failed to fetch diamonds. Please try again.";
    yield put(fetchDiamondsFailure(errorMessage));
  }
}

export default function* diamondFilterSaga() {
  yield takeLatest(fetchFilterConfigRequest.type, handleFetchFilterConfig);
  yield takeLatest(fetchDiamondsRequest.type, handleFetchDiamonds);
}
