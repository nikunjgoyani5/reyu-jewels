import React, { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../hooks/reduxHooks";
import { fetchOrdersRequest, fetchOrderDetailsRequest } from "../../../redux/orderhistory/orderhistorySlice";
import { Package, ChevronLeft, ChevronRight, Download, Loader2 } from "lucide-react";
import OrderDetailDrawer from "./OrderDetailModal";
import { downloadFile } from "../../../utils/download";

/* ─── Helper ─────────────────────────────────────── */
const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric", month: "short", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

const StatusBadge = ({ status }: { status?: string }) => {
  if (!status) return <span className="text-stone-300">-</span>;
  const s = status.toLowerCase();
  const isConfirmed = s === "confirmed";
  const isCancelled = s === "cancelled";

  return (
    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${isConfirmed ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
      isCancelled ? "bg-rose-50 text-rose-700 border-rose-100" :
        "bg-stone-50 text-stone-600 border-stone-100"
      }`}>
      {status}
    </span>
  );
};

/* ─── Component ──────────────────────────────────── */
const OrderHistoryPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { orders, pagination, loading, error } = useAppSelector((s) => s.orderHistory);
  const [page, setPage] = useState(1);
  const [isDrawerOpen, setDrawer] = useState(false);

  useEffect(() => {
    dispatch(fetchOrdersRequest({ page, limit: 10 }));
  }, [dispatch, page]);

  const openDetails = (orderId: string) => {
    dispatch(fetchOrderDetailsRequest(orderId));
    setDrawer(true);
  };



  /* ── Error State ── */
  if (error) {
    return (
      <div className="font-['Poppins',sans-serif] flex flex-col items-center justify-center min-h-screen p-6 bg-[#F7F6F3]">
        <div className="bg-white rounded-2xl border border-red-100 shadow-sm p-10 flex flex-col items-center gap-4 text-center max-w-md w-full">
          <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center">
            <Package className="text-red-400 w-8 h-8" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-stone-900 mb-1">Something went wrong</h3>
            <p className="text-stone-400 text-sm font-medium">{error}</p>
          </div>

        </div>
      </div>
    );
  }

  /* ── Main ── */
  return (
    <div className="font-['Poppins'] p-5 sm:p-6 bg-[#F8F9FB] min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* ── Page Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-11 h-11 rounded-2xl bg-[#70563F] flex items-center justify-center shadow-md shadow-[#70563F]/20">
                <Package className="text-white w-5 h-5" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">Order History</h1>
            </div>
            <p className="text-stone-400 text-sm font-medium pl-14">Track and manage your premium diamond acquisitions</p>
          </div>
        </div>

        {/* ── Table Card ── */}
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm flex flex-col overflow-hidden" style={{ maxHeight: "calc(100vh - 200px)" }}>
          <div className="overflow-auto flex-1 custom-scrollbar">
            <table className="w-full text-left">
              <thead className="sticky top-0 z-10 bg-stone-50 border-b border-stone-100 shadow-sm">
                <tr className="bg-stone-50 border-b border-stone-100">
                  {["Order ID", "Qty", "Total Amount", "Status", "Supplier", "Date", "Actions"].map((h, i) => (
                    <th
                      key={h}
                      className={`px-6 py-4 text-xs font-bold text-stone-400 uppercase tracking-widest whitespace-nowrap ${i >= 1 && i <= 5 ? "text-center" : i === 6 ? "text-right" : ""
                        }`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">

                {/* Loading row */}
                {loading && (
                  <tr>
                    <td colSpan={8} className="py-24 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Loader2 className="w-10 h-10 text-[#70563F] animate-spin" />
                        <span className="text-sm font-medium text-stone-400">Fetching your history…</span>
                      </div>
                    </td>
                  </tr>
                )}

                {/* Empty row */}
                {!loading && orders.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-24 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-16 h-16 bg-stone-50 rounded-2xl flex items-center justify-center">
                          <Package className="text-stone-200 w-8 h-8" />
                        </div>
                        <div>
                          <p className="text-base font-bold text-stone-800">No orders found</p>
                          <p className="text-sm text-stone-400 font-medium mt-0.5">Your order history is currently empty.</p>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}

                {/* Data rows */}
                {!loading && orders.map((order) => (
                  <tr
                    key={order._id}
                    className="group hover:bg-[#70563F]/5 transition-colors duration-150 cursor-pointer"
                    onClick={() => openDetails(order._id)}
                  >
                    {/* Order ID */}
                    <td className="px-6 py-5">
                      <span className="text-sm font-bold text-[#70563F] group-hover:underline underline-offset-2">
                        {order.orderId}
                      </span>
                    </td>


                    {/* Qty */}
                    <td className="px-6 py-5 text-center">
                      <span className="text-sm font-bold text-stone-900">
                        {order.items.reduce((acc, item) => acc + (item.quantity || 0), 0)}
                      </span>
                    </td>

                    {/* Total Amount */}
                    <td className="px-6 py-5 text-center">
                      <span className="text-sm font-bold text-stone-900">
                        ₹{order.totalAmount.toLocaleString()}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-5 text-center">
                      <StatusBadge status={order.status} />
                    </td>

                    {/* Supplier */}
                    <td className="px-6 py-5">
                      <span className="text-sm font-semibold text-stone-600">
                        {order.supplierInformation?.fullName || "Reyu Jewels"}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="px-6 py-5 text-center">
                      <span className="text-sm font-medium text-stone-500 whitespace-nowrap">
                        {formatDate(order.soldAt || order.createdAt)}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={(e) => { e.stopPropagation(); openDetails(order._id); }}
                          className="px-4 py-2 bg-stone-100 hover:bg-[#70563F] hover:text-white text-stone-700 rounded-xl text-sm font-semibold transition-all duration-200 active:scale-95 cursor-pointer"
                        >
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ── Pagination ── */}
          {(pagination?.total !== undefined && pagination.total > 0) || (orders && orders.length > 0) ? (
            <div className="px-8 py-5 bg-stone-50 border-t border-stone-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-stone-400 font-medium">
                Showing{" "}
                <span className="font-bold text-stone-800">{(page - 1) * 10 + 1}</span>
                {" – "}
                <span className="font-bold text-stone-800">{Math.min(page * 10, pagination?.total || 0)}</span>
                {" of "}
                <span className="font-bold text-stone-800">{pagination?.total || orders?.length || 0}</span> orders
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={!pagination?.hasPrev}
                  className="w-10 h-10 flex items-center justify-center bg-white border border-stone-200 rounded-xl text-stone-500 hover:border-[#70563F] hover:text-[#70563F] disabled:opacity-30 disabled:pointer-events-none transition-all shadow-sm cursor-pointer"
                >
                  <ChevronLeft size={18} />
                </button>

                <div className="flex gap-1">
                  {Array.from({ length: Math.min(pagination?.pages || 1, 5) }, (_, i) => {
                    const pageNum = i + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPage(pageNum)}
                        className={`w-10 h-10 rounded-xl text-sm font-bold transition-all cursor-pointer ${pageNum === page
                          ? "bg-[#70563F] text-white shadow-md shadow-[#70563F]/25"
                          : "bg-white border border-stone-200 text-slate-600 hover:border-[#70563F] hover:text-[#70563F]"
                          }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  {pagination && pagination.pages > 5 && <span className="flex items-end px-1 text-slate-400">...</span>}
                </div>

                <button
                  onClick={() => setPage((p) => Math.min(pagination?.pages || 1, p + 1))}
                  disabled={!pagination?.hasNext}
                  className="w-10 h-10 flex items-center justify-center bg-white border border-stone-200 rounded-xl text-stone-500 hover:border-[#70563F] hover:text-[#70563F] disabled:opacity-30 disabled:pointer-events-none transition-all shadow-sm cursor-pointer"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Detail Drawer */}
      <OrderDetailDrawer isOpen={isDrawerOpen} onClose={() => setDrawer(false)} />
    </div>
  );
};

/* ─── Pagination Button ──────────────────────────── */
function PagButton({
  children, onClick, disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-10 h-10 flex items-center justify-center bg-white border border-stone-200 rounded-xl text-stone-500 hover:border-[#70563F] hover:text-[#70563F] disabled:opacity-30 disabled:pointer-events-none transition-all shadow-sm cursor-pointer"
    >
      {children}
    </button>
  );
}

export default OrderHistoryPage;