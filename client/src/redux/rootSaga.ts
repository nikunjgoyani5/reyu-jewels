import { all, fork } from "redux-saga/effects";
import authSaga from "../redux/auth/authSaga";
import adminProfileSaga from "./adminProfile/adminProfileSaga";
import diamondFilterSaga from "./diamondsfilter/diamondfilterSaga";
import diamondSaga from "./diamond/diamondSaga";
import inquirySaga from "./inquiry/inquirySaga";
import basketSaga from "./basket/basketSaga";
import orderSaga from "./order/orderSaga";
import diamondDetailsSaga from "./diamondsdetails/diamondDetailsSaga";
import wishlistSaga from "./wishlist/wishlistSaga";

import dashboardSaga from "./dashboard/dashboardSaga";
import userDashboardSaga from "./userDashboard/userDashboardSaga";
import savedSearchSaga from "./savedsearch/savedsearchSaga";
import orderHistorySaga from "./orderhistory/orderhistorySaga";
import recentInquirySaga from "./recentinquiry/recentinquirySaga";

export default function* rootSaga() {
  yield all([
    fork(authSaga),
    fork(diamondFilterSaga),
    fork(diamondDetailsSaga),
    fork(wishlistSaga),
    fork(savedSearchSaga),
    adminProfileSaga(),
    diamondSaga(),
    inquirySaga(),
    basketSaga(),
    orderSaga(),
    dashboardSaga(),
    userDashboardSaga(),
    fork(orderHistorySaga),
    fork(recentInquirySaga),
  ]);
}