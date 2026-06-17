import { call, put, takeLatest, select } from "redux-saga/effects";
import type { SagaIterator } from "redux-saga";
import type { AxiosResponse } from "axios";
import { toast } from "react-hot-toast";
import {
  fetchWishlistRequest,
  fetchWishlistSuccess,
  fetchWishlistFailure,
  toggleWishlistRequest,
  toggleWishlistSuccess,
  toggleWishlistFailure,
} from "./wishlistSlice";
import { fetchWishlistApi, toggleWishlistApi } from "../../services/wishlist.api";
import type { RootState } from "../store";

import { normalizeDiamond } from "../../utils/diamondNormalization";

// Selector to get token from auth state
const selectToken = (state: RootState) => state.auth.token;

function* handleFetchWishlist(action: ReturnType<typeof fetchWishlistRequest>): SagaIterator {
  try {
    const token = yield select(selectToken);
    if (!token) throw new Error("No auth token found");

    const { page = 1, limit = 10 } = action.payload || {};
    const response = yield call(fetchWishlistApi, token, page, limit);

    if (response && response.success) {
      const rawItems = response.data || [];
      const pagination = response.pagination || {
        page: 1,
        limit: 10,
        total: rawItems.length,
        pages: 1,
        hasNext: false,
        hasPrev: false
      };

      const normalizedItems = rawItems
        .map((item: any) => {
          // The API response has diamond data nested in diamondId.data
          // and the diamond ID at diamondId._id.
          const diamondInfo = item.diamondId || {};
          const innerData = diamondInfo.data || {};

          // Construct a flat object that normalizeDiamond can process easily
          const diamondDataForNormalization = {
            ...innerData,
            _id: diamondInfo._id || item.diamondId, // Use the diamond's _id
            wishlistEntryId: item._id, // Keep the wishlist entry ID for internal use
            addedAt: item.addedAt
          };

          const normalized = normalizeDiamond(diamondDataForNormalization);

          return {
            ...normalized,
            wishlistEntryId: item._id,
            id: normalized.id || diamondInfo._id || item.diamondId,
            isRemoved: false
          };
        })
        .filter((item: any) => {
          return (
            item.shape &&
            item.shape !== "-" &&
            Number(item.carat) > 0
          );
        });

      yield put(fetchWishlistSuccess({ items: normalizedItems, pagination }));
    } else {
      yield put(fetchWishlistFailure(response?.message || "Failed to fetch wishlist items"));
    }
  } catch (error: any) {
    const errorMessage = error.message || "Failed to fetch wishlist";
    yield put(fetchWishlistFailure(errorMessage));
  }
}

function* handleToggleWishlist(action: ReturnType<typeof toggleWishlistRequest>): SagaIterator {
  try {
    const token = yield select(selectToken);
    if (!token) {
      toast.error("Please login to manage wishlist");
      yield put(toggleWishlistFailure("Not authenticated"));
      return;
    }

    const diamondId = action.payload;
    const response = yield call(toggleWishlistApi, diamondId, token);

      if (response) {
        // Normalize the diamond data if it's an "add" operation returning data
        // The toggle response might also have the nested structure
        const entry = response.data;
        const diamondInfo = entry?.diamondId || {};
        const innerData = diamondInfo.data || {};

        const normalizedData = entry ? {
          ...normalizeDiamond({ ...innerData, _id: diamondInfo._id || entry.diamondId }),
          wishlistEntryId: entry._id,
          isRemoved: false,
          id: diamondInfo._id || entry.diamondId || entry._id // Ensure top-level id is the diamond ID
        } : null;

        yield put(toggleWishlistSuccess({
          diamondId,
          message: response.message || "Wishlist updated",
          data: normalizedData
        }));

      const serverMessage = (response.message || "").toLowerCase();
      
      if (serverMessage.includes("removed") || serverMessage.includes("deleted") || !normalizedData) {
        toast.success("Removed item from wishlist");
      } else {
        toast.success("Added successfully to the wishlist");
      }

      // We don't call fetchWishlistRequest() here anymore to avoid full-page loading flickers.
      // The optimistic update in toggleWishlistSuccess handles the UI removal.
    } else {
      yield put(toggleWishlistFailure("Failed to toggle wishlist"));
    }
  } catch (error: any) {
    const errorMessage = error.message || "Failed to update wishlist";
    yield put(toggleWishlistFailure(errorMessage));
    toast.error(errorMessage);
  }
}

export default function* wishlistSaga() {
  yield takeLatest(fetchWishlistRequest.type, handleFetchWishlist);
  yield takeLatest(toggleWishlistRequest.type, handleToggleWishlist);
}
