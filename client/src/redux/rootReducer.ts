import { combineReducers } from "@reduxjs/toolkit";
import authReducer from "./auth/authSlice";
import diamondFilterReducer from "./diamondsfilter/diamondfilterSlice";
import adminProfileReducer from "./adminProfile/adminProfileSlice";
import diamondReducer from "./diamond/diamondSlice";
import inquiryReducer from "./inquiry/inquirySlice";
import basketReducer from "./basket/basketSlice";
import orderReducer from "./order/orderSlice";
import diamondDetailsReducer from "./diamondsdetails/diamondDetailsSlice";
import wishlistReducer from "./wishlist/wishlistSlice";
import dashboardReducer from "./dashboard/dashboardSlice";
import userDashboardReducer from "./userDashboard/userDashboardSlice";
import savedSearchReducer from "./savedsearch/savedsearchSlice";
import orderHistoryReducer from "./orderhistory/orderhistorySlice";
import recentInquiryReducer from "./recentinquiry/recentinquirySlice";


const rootReducer = combineReducers({
  auth: authReducer,
  diamondFilter: diamondFilterReducer,
  adminProfile: adminProfileReducer,
  diamond: diamondReducer,
  inquiry: inquiryReducer,
  basket: basketReducer,
  order: orderReducer,
  diamondDetails: diamondDetailsReducer,
  wishlist: wishlistReducer,
  dashboard: dashboardReducer,
  userDashboard: userDashboardReducer,
  savedSearch: savedSearchReducer,
  orderHistory: orderHistoryReducer,
  recentInquiry: recentInquiryReducer,
});

export default rootReducer;