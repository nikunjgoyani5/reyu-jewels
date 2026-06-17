import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { columns } from "./columns";
import OrderTable from "./OrderTable";
import { TrendingUp, Package, Gem, Filter, CheckCircle2, AlertCircle, XCircle } from "lucide-react";
import FilterPanel from "../common/FilterPanel";
import OrderDetailPanel from "./OrderDetailPanel";
import { fetchOrdersRequest, fetchOrderDetailsRequest, clearSelectedOrder } from "../../../redux/order/orderSlice";
import { mapOrderToOrderDetail } from "../RecentInquiryPage/Orderdetail.types";
import { type RootState } from "../../../redux/store";

export default function OrderHistory() {
  const dispatch = useDispatch();
  const { orders, totalOrders, totalPages, currentPage, loading, selectedOrder: reduxSelectedOrder, stats: reduxStats } = useSelector((state: RootState) => state.order);

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState({
    minAmount: "",
    maxAmount: "",
    startDate: "",
    endDate: "",
    minDiamonds: "",
    maxDiamonds: "",
  });

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch orders whenever page, search or advanced filters change
  useEffect(() => {
    dispatch(fetchOrdersRequest({
      page,
      limit: pageSize,
      filters: {
        ...advancedFilters,
        search: debouncedSearch
      }
    }));
  }, [dispatch, page, debouncedSearch, advancedFilters, pageSize]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const selectedOrder = useMemo(() => {
    if (!selectedOrderId) return null;

    // Use reduxSelectedOrder if it matches the current selectedOrderId
    if (reduxSelectedOrder && (reduxSelectedOrder._id === selectedOrderId || reduxSelectedOrder.id === selectedOrderId || reduxSelectedOrder.orderId === selectedOrderId)) {
      return mapOrderToOrderDetail(reduxSelectedOrder);
    }

    const order = orders.find((o: any) => (o._id === selectedOrderId || o.id === selectedOrderId));
    if (!order) return null;
    return mapOrderToOrderDetail(order);
  }, [selectedOrderId, orders, reduxSelectedOrder]);

  const handleRowClick = (order: any) => {
    const id = order._id || order.id;
    setSelectedOrderId(id);
    dispatch(fetchOrderDetailsRequest(id));
  };

  const handleClosePanel = () => {
    setSelectedOrderId(null);
    dispatch(clearSelectedOrder());
  };

  const handleApplyAdvancedFilters = (filters: any) => {
    setAdvancedFilters(filters);
    setPage(1);
    setIsFilterOpen(false);
  };

  const handleClearAdvancedFilters = () => {
    setAdvancedFilters({
      minAmount: "",
      maxAmount: "",
      startDate: "",
      endDate: "",
      minDiamonds: "",
      maxDiamonds: "",
    });
    setPage(1);
    setIsFilterOpen(false);
  };

  const statsDisplay = [
    {
      label: "Total Orders",
      value: reduxStats?.totalOrders?.toString() || totalOrders?.toString() || "0",
      sub: "System Total",
      icon: Package,
      iconBg: "bg-blue-500",
      accent: "bg-blue-500",
      border: "border-l-blue-500",
    },
    {
      label: "Total Revenue",
      value: `₹${(reduxStats?.totalRevenue || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      sub: "Net Confirmed",
      icon: TrendingUp,
      iconBg: "bg-[#d4a84b]",
      accent: "bg-[#d4a84b]",
      border: "border-l-[#d4a84b]",
      isMain: true,
    },
    {
      label: "Confirmed",
      value: reduxStats?.confirmedCount?.toString() || "0",
      sub: "Successful",
      icon: CheckCircle2,
      iconBg: "bg-emerald-500",
      accent: "bg-emerald-500",
      border: "border-l-emerald-500",
    },
    {
      label: "Disputed",
      value: reduxStats?.disputedCount?.toString() || "0",
      sub: "In Review",
      icon: AlertCircle,
      iconBg: "bg-amber-500",
      accent: "bg-amber-500",
      border: "border-l-amber-500",
    },
    {
      label: "Cancelled",
      value: reduxStats?.cancelledCount?.toString() || "0",
      sub: "Rejected",
      icon: XCircle,
      iconBg: "bg-rose-500",
      accent: "bg-rose-500",
      border: "border-l-rose-500",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f1f5f9]">
      <div className="mx-auto px-8 py-10">

        {/* Page Header */}
        <div className="flex flex-col mb-10">
          <div className="flex items-center justify-between mb-8 font-poppins">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight ">Order History</h1>
              <p className="text-[14px] text-[#A6A7A9] font-md mt-1">Manage and monitor all diamond transactions</p>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {statsDisplay.map(({ label, value, sub, icon: Icon, isMain, iconBg, accent, border }) => (
              <div
                key={label}
                className={`group relative overflow-hidden rounded-[14px] p-[22px] border border-transparent border-l-[3px] bg-white transition-all duration-300 hover:-translate-y-[2px] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] shadow-sm ${border} ${isMain ? "bg-[#0f1923]" : "bg-white"
                  }`}
              >
                {/* Icon */}
                <div
                  className={`w-[40px] h-[40px] rounded-[11px] flex items-center justify-center mb-5 transition-transform group-hover:scale-110 duration-300 ${iconBg}`}
                >
                  <Icon className="w-[17px] h-[17px] text-white" />
                </div>

                {/* Label */}
                <p
                  className={`text-[10px] font-bold tracking-[0.12em] uppercase mb-1.5 ${isMain ? "text-[#c9924e]" : "text-slate-400"
                    }`}
                >
                  {label}
                </p>

                {/* Value */}
                <h3
                  className={`text-[26px] font-black tracking-tight leading-none ${isMain ? "text-slate-900" : "text-slate-900"
                    }`}
                >
                  {value}
                </h3>

                {/* Sub */}
                <p
                  className={`text-[11px] font-semibold mt-2 ${isMain ? "text-[#c9924e]/70" : "text-slate-400"
                    }`}
                >
                  {sub}
                </p>

                {/* Bottom accent line */}
                <div className={`mt-4 h-[2px] w-6 rounded-full opacity-50 ${accent}`} />
              </div>
            ))}
          </div>
        </div>

        {/* Filters & Actions Row */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-4">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:flex-initial">
              <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search orders..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                className="pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 outline-none focus:border-[#b8924a] focus:ring-1 focus:ring-[#b8924a] transition-all w-full md:w-[320px] shadow-sm"
              />
            </div>

            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 hover:border-[#b8924a] transition-all shadow-sm ${isFilterOpen ? 'border-[#b8924a] ring-1 ring-[#b8924a]' : ''}`}
            >
              <Filter className={`w-4 h-4 ${isFilterOpen ? 'text-[#b8924a]' : 'text-slate-500'}`} />
              <span className="font-semibold">Advanced Filters</span>
            </button>
          </div>
        </div>

        {/* Filter Panel */}
        {isFilterOpen && (
          <div className="mb-6 animate-in slide-in-from-top-2 duration-300">
            <FilterPanel
              onApply={handleApplyAdvancedFilters}
              onClear={handleClearAdvancedFilters}
              onClose={() => setIsFilterOpen(false)}
              initialFilters={advancedFilters}
            />
          </div>
        )}

        {/* Table */}
        <OrderTable
          data={orders || []}
          columns={columns}
          totalPages={totalPages}
          currentPage={currentPage}
          onPageChange={handlePageChange}
          onRowClick={handleRowClick}
          loading={loading}
          pageSize={pageSize}
          onPageSizeChange={setPageSize}
          totalRecords={totalOrders}
        />

        {/* Order Detail Panel */}
        <OrderDetailPanel
          order={selectedOrder}
          onClose={handleClosePanel}
        />

      </div>
    </div>
  );
}

