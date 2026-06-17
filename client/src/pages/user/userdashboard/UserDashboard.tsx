import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Loader2, AlertCircle } from "lucide-react";

// Components
import StatsSection from "./StatsSection";
import SavedSearchesSection from "./SavedSearchesSection";
import CartSummarySection from "./CartSummarySection";
import RecentInquiriesSection from "./RecentInquiriesSection";
import RecentOrdersSection from "./RecentOrdersSection";

// Redux
import { fetchUserDashboardRequest } from "../../../redux/userDashboard/userDashboardSlice";
import { fetchOrderDetailsRequest } from "../../../redux/orderhistory/orderhistorySlice";
import { fetchInquiryDetailsRequest as fetchInquiryDetailsAction } from "../../../redux/recentinquiry/recentinquirySlice";
import { type RootState } from "../../../redux/store";

// Components
import OrderDetailDrawer from "../orderhistory/OrderDetailModal";
import RequestDetails from "../recentinquiry/RecentInquiryDetails";

const UserDashboard: React.FC = () => {
  const dispatch = useDispatch();
  const { data, loading, error } = useSelector((state: RootState) => state.userDashboard);
  const { user } = useSelector((state: RootState) => state.auth);

  const [isDrawerOpen, setDrawerOpen] = React.useState(false);
  const [isInquiryDrawerOpen, setInquiryDrawerOpen] = React.useState(false);
  const [selectedInquiryId, setSelectedInquiryId] = React.useState<string>("");

  useEffect(() => {
    dispatch(fetchUserDashboardRequest());
  }, [dispatch]);

  const handleOrderClick = (orderId: string) => {
    dispatch(fetchOrderDetailsRequest(orderId));
    setDrawerOpen(true);
  };

  const handleInquiryClick = (id: string) => {
    setSelectedInquiryId(id);
    dispatch(fetchInquiryDetailsAction(id));
    setInquiryDrawerOpen(true);
  };

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  if (loading && !data) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-[#B88F5F] animate-spin mb-4" />
        <p className="text-gray-500 font-medium animate-pulse">Loading your dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-6">
        <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8 text-red-500" />
        </div>
        <h3 className="text-lg font-bold text-black mb-2">Something went wrong</h3>
        <p className="text-gray-500 text-center max-w-md mb-6">{error}</p>
        <button
          onClick={() => dispatch(fetchUserDashboardRequest())}
          className="px-6 py-2 bg-[#B88F5F] text-white rounded-lg font-bold hover:bg-[#a67e52] transition-colors cursor-pointer"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FC] font-poppins">
      <main className="max-w-7xl mx-auto px-6 py-8 space-y-10">
        {/* Welcome */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <h1 className="text-4xl font-black text-black tracking-tight leading-tight">
              Welcome , <span className="text-[#B88F5F]">{
                (typeof user?.fullName === 'string' ? user.fullName.split(" ")[0] : null) ||
                (typeof user?.userName === 'string' ? user.userName.split(" ")[0] : null) ||
                "there"
              }</span> 👋
            </h1>
            <p className="text-gray-400 text-sm font-medium mt-2 flex items-center gap-2">
              <span className="w-8 h-[1px] bg-gray-200" />
              {today}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex flex-col items-end">
              <p className="text-[12px] font-bold text-gray-400 uppercase tracking-widest">Account Status</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[13px] font-bold text-black">Premium Member</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
              </div>
            </div>
          </div>
        </div>

        {/* ── 1. Stats Cards ── */}
        {data && <StatsSection cards={data.statCards} />}

        {/* ── 2+3. Saved Searches + Cart ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="h-full">
            {data && <SavedSearchesSection searches={data.savedSearches} />}
          </div>
          <div className="h-full">
            {data && <CartSummarySection cart={data.cartSummary} />}
          </div>
        </div>

        {/* ── 4. Recent Inquiries ── */}
        {data && <RecentInquiriesSection inquiries={data.recentInquiries} onRowClick={handleInquiryClick} />}

        {/* ── 5. Recent Orders ── */}
        {data && <RecentOrdersSection orders={data.recentOrders} onRowClick={handleOrderClick} />}
      </main>

      {/* Detail Drawers */}
      <OrderDetailDrawer isOpen={isDrawerOpen} onClose={() => setDrawerOpen(false)} />
      {isInquiryDrawerOpen && (
        <RequestDetails 
          inquiryId={selectedInquiryId} 
          onClose={() => setInquiryDrawerOpen(false)} 
        />
      )}

    </div>
  );
};

export default UserDashboard;
