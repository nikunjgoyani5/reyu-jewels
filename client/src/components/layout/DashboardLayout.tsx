 import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../redux/store";
import { checkIsAdmin } from "../../utils/constants/authUtils";
import { fetchWishlistRequest } from "../../redux/wishlist/wishlistSlice";
import { fetchBasketRequest } from "../../redux/basket/basketSlice";

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const dispatch = useDispatch();
  const { user, token } = useSelector((state: RootState) => state.auth);
  const { isFetched: wishlistFetched } = useSelector((state: RootState) => state.wishlist);
  const { isFetched: basketFetched } = useSelector((state: RootState) => state.basket);
  const userRole = user ? (checkIsAdmin(user.role) ? "ADMIN" : "USER") : null;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const isListingPage = location.pathname === '/diamonds/listing' || location.pathname === '/user/cart';

  useEffect(() => {
    // Only fetch if we have a valid USER AND a token (not ADMIN and not logged out)
    if (userRole === "USER" && token) {
      if (!wishlistFetched) {
        dispatch(fetchWishlistRequest());
      }
      if (!basketFetched) {
        dispatch(fetchBasketRequest());
      }
    }
  }, [dispatch, userRole, token, wishlistFetched, basketFetched]);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 relative">
      {/* Hide Sidebar for guests or on listing pages */}
      {!isListingPage && user && (
        <Sidebar role={userRole as "ADMIN" | "USER"} isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
      )}
      <main className="flex-1 overflow-y-auto w-full">
        {/* Hide Navbar for guests */}
        {user && <Navbar userRole={userRole as "ADMIN" | "USER"} toggleSidebar={() => setSidebarOpen(true)} />}
        <div className="flex-1">
          {children}
        </div>
        {userRole === "USER" && <Footer />}
      </main>
    </div>
  );
};

export default DashboardLayout;