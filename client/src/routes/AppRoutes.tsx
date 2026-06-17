import { useEffect } from "react";
import { toast } from "react-hot-toast";
import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import DashboardLayout from "../components/layout/DashboardLayout";
import { checkIsAdmin } from "../utils/constants/authUtils";
import useAuthCheck from "../hooks/useAuthCheck";
import { resetAuthState } from "../redux/auth/authSlice";

/* ================= AUTH PAGES ================= */
import Register from "../pages/user/auth/Register";
import Login from "../pages/user/auth/Login";
import VerifyOtp from "../pages/user/auth/VerifyOtp";
import ForgotPassword from "../pages/user/auth/ForgotPassword";
import ResetPassword from "../pages/user/auth/ResetPassword";

/* ================= USER PAGES ================= */
// import Home from "../pages/user/home/Home";
import UserDashboard from "../pages/user/userdashboard/UserDashboard";
import DiamondFilterPage from "../pages/user/diamondsfilter/DiamondFilterPage";
// import DiamondDetailsPage from "../pages/user/diamondsdetails/DiamondDetailsPage";
import CartPage from "../pages/user/cart/CartPage";
import WishlistPage from "../pages/user/wishlist/WishlistPage";
import SavedSearchesPage from "../pages/user/savedsearches/SavedSearchesPage";
import RequestsPage from "../pages/user/recentinquiry/RecentInquiryPage";
import DiamondListingPage from "../pages/user/diamondslisting/DiamondListingPage";
import DiamondDetailsPage from "../pages/user/diamondsdetails/DiamondDetailsPage";
import UserOrderHistoryPage from "../pages/user/orderhistory/OrderHistoryPage";
import PrivacyPolicy from "../pages/user/policy/PrivacyPolicy";
import TermsOfService from "../pages/user/policy/TermsOfService";
import SupportPage from "../pages/user/policy/SupportPage";



/* ================= ADMIN PAGES ================= */
import DashboardPage from "../pages/admin/DashboardPage";
import ProfilePage from "../pages/admin/ProfilePage";
import StockInventoryPage from "../pages/admin/StockInventoryPage";
import RecentInquiryPage from "../pages/admin/RecentInquiryPage";
import AddManualStockPage from "../pages/admin/AddManualStockPage";
import EditManualStockPage from "../pages/admin/EditManualStockPage";
import OrderHistoryPage from "../pages/admin/OrderHistoryPage";

import ProtectedAdminRoute from "./ProtectedAdminRoute";
import ProtectedUserRoute from "./ProtectedUserRoute";
import LoggedInProtected from "./LoggedInProtected";

/* ================= Layout Wrapper ================= */
const LayoutWrapper = () => (
  <DashboardLayout>
    <Outlet />
  </DashboardLayout>
);

const AuthenticatedRoute = () => {
  const { token, user } = useSelector((store: RootState) => store.auth);
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
};

const AppRoutes = () => {
  const dispatch = useDispatch();
  const { user, error } = useSelector((store: RootState) => store.auth);
  const isAdminUser = checkIsAdmin(user?.role);

  // Check for token expiration/validity
  useAuthCheck();

  // Watch for global auth errors
  useEffect(() => {
    if (error === "Invalid token. Please log in again.") {
      console.warn("Global auth error detected. Clearing state.");
      dispatch(resetAuthState());
      toast.error("Your session is invalid. Please login again.");
    }
  }, [error, dispatch]);

  return (
    <Routes>

      {/* ================= PUBLIC ACCESS ROUTES ================= */}
      <Route element={<LayoutWrapper />}>
        <Route path="/diamonds/:diamondId" element={<DiamondDetailsPage />} />
        <Route path="/api/diamonds/share/:diamondId" element={<DiamondDetailsPage />} />
      </Route>

      {/* ================= AUTH ROUTES ================= */}
      <Route element={<LoggedInProtected />}>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>

      {/* ================= DASHBOARD LAYOUT ROUTES ================= */}
      <Route element={<LayoutWrapper />}>

        {/* ================= ADMIN ROUTES ================= */}
        <Route element={<ProtectedAdminRoute />}>
          <Route path="/admin/dashboard" element={<DashboardPage />} />
          <Route path="/admin/stock" element={<StockInventoryPage />} />
          <Route path="/admin/stock/add" element={<AddManualStockPage />} />
          <Route path="/admin/stock/edit/:id" element={<EditManualStockPage />} />
          <Route path="/admin/inquiries" element={<RecentInquiryPage />} />
          <Route path="/admin/orders" element={<OrderHistoryPage />} />
          <Route path="/admin/profile" element={<ProfilePage />} />
        </Route>

        {/* ================= USER ROUTES ================= */}
        <Route element={<ProtectedUserRoute />}>
          {/* <Route path="/user/dashboard" element={<Home />} /> */}
          <Route path="/user/dashboard" element={<UserDashboard />} />
          <Route path="/user/favourites" element={<WishlistPage />} />
          <Route path="/user/natural-diamonds" element={<DiamondFilterPage type="natural" />} />
          <Route path="/user/lab-diamonds" element={<DiamondFilterPage type="lab" />} />
          <Route path="/user/inquiry" element={<RequestsPage />} />
          <Route path="/user/saved-searches" element={<SavedSearchesPage />} />
          <Route path="/user/orders" element={<UserOrderHistoryPage />} />
          <Route path="/diamonds/listing" element={<DiamondListingPage />} />
          <Route path="/user/privacy" element={<PrivacyPolicy />} />
          <Route path="/user/terms" element={<TermsOfService />} />
          <Route path="/user/support" element={<SupportPage />} />
        </Route>
      </Route>

      {/* ================= CART ROUTE ================= */}
      <Route element={<ProtectedUserRoute />}>
        <Route path="/user/cart" element={<CartPage />} />
      </Route>

      {/* ================= FALLBACK ================= */}
      <Route
        path="*"
        element={
          <Navigate
            to={isAdminUser ? "/admin/dashboard" : "/user/dashboard"}
            replace
          />
        }
      />

      {/* Root Route */}
      <Route
        path="/"
        element={
          <Navigate
            to={isAdminUser ? "/admin/dashboard" : "/user/dashboard"}
            replace
          />
        }
      />

    </Routes>
  );
};

export default AppRoutes;



