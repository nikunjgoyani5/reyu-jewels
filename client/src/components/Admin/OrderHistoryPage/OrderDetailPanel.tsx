import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { OrderDetail } from "../RecentInquiryPage/Orderdetail.types";
import { formatDate } from "../RecentInquiryPage/Orderdetail.types";
import { type RootState } from "../../../redux/store";
import StatusBadge from "../RecentInquiryPage/StatusBadge";
import { updateOrderStatusRequest } from "../../../redux/order/orderSlice";
import OrderStatusDropdown from "./OrderStatusDropdown";

// ─── Icons ────────────────────────────────────────────────────────────────────

const CloseIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
  </svg>
);

// ─── Diamond placeholder image ────────────────────────────────────────────────

const DiamondPlaceholder = () => (
  <div className="w-35 h-35 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 overflow-hidden">
    <svg className="w-10 h-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2l8 6-8 14L4 8l8-6z" />
    </svg>
  </div>
);

// ─── Diamond image component ──────────────────────────────────────────────────

function DiamondImage({ src, alt }: { src: string; alt: string }) {
  const [error, setError] = useState(false);

  if (!src || error) return <DiamondPlaceholder />;

  return (
    <div className="w-35 h-35 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 overflow-hidden">
      <img
        src={src}
        alt={alt}
        className="object-cover w-full h-full"
        onError={() => setError(true)}
      />
    </div>
  );
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface OrderDetailPanelProps {
  order: OrderDetail | null;
  onClose: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function OrderDetailPanel({ order, onClose }: OrderDetailPanelProps) {
  const dispatch = useDispatch();
  const { detailsLoading } = useSelector((state: RootState) => state.order);
  const isOpen = !!order || detailsLoading;

  const handleStatusChange = (newStatus: string) => {
    if (order) {
      dispatch(updateOrderStatusRequest({ orderId: order.id, status: newStatus }));
    }
  };

  // Prevent body scroll when panel is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <>
      {/* ── Backdrop ── */}
      <div
        onClick={onClose}
        className={[
          "fixed inset-0 z-40 bg-black/30 transition-opacity duration-300 cursor-pointer",
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none",
        ].join(" ")}
      />

      {/* ── Slide-in Panel ── */}
      <div
        className={[
          "fixed top-0 right-0 h-full z-50 bg-white shadow-2xl flex flex-col",
          "transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "translate-x-full",
        ].join(" ")}
        style={{ width: "650px", fontFamily: "'Poppins', sans-serif" }}
      >
        {detailsLoading && (
          <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px] flex items-center justify-center z-[60]">
            <div className="w-10 h-10 border-4 border-[#B88F5F] border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {order && (
          <>
            {/* ── Header ── */}
            <div className="px-7 pt-7 pb-5 flex items-center justify-between border-b border-slate-100 shrink-0">
              <div>
                <h2 className="text-2xl font-semibold text-[#000000]">
                  Order {order.orderNumber}
                </h2>
                <p className="text-[13px] text-[#90A1B9] mt-0.5">
                  {order.orderDate ? new Date(order.orderDate).toLocaleDateString() : "-"}
                </p>
              </div>

              <div className="flex items-center gap-6">
                <div className="mt-1">
                  <OrderStatusDropdown
                    status={order.status}
                    onChange={handleStatusChange}
                  />
                </div>
                <button
                  onClick={onClose}
                  className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <CloseIcon />
                </button>
              </div>
            </div>

            {/* ── Scrollable Body ── */}
            <div className="flex-1 overflow-y-auto px-7 py-5 flex flex-col gap-6">

              {/* ── Reported Issue ── */}
              {order.issue && order.issue.message && order.issue.message.trim() !== "" && (
                <div className={`p-5 rounded-2xl border transition-all ${order.status === "Cancelled"
                  ? "bg-rose-50 border-rose-300 shadow-sm shadow-rose-100/20"
                  : order.status === "Disputed" || order.status === "Pending"
                    ? "bg-slate-50 border-slate-300 shadow-sm shadow-slate-100/20"
                    : order.issue.isResolved
                      ? "bg-emerald-50 border-emerald-300 shadow-sm shadow-emerald-100/20"
                      : "bg-rose-50 border-rose-300 shadow-sm shadow-rose-100/20"
                  }`}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${order.status === "Cancelled"
                        ? "bg-rose-500"
                        : order.status === "Disputed" || order.status === "Pending"
                          ? "bg-slate-400 animate-pulse"
                          : order.issue.isResolved ? "bg-emerald-500" : "bg-rose-500 animate-pulse"
                        }`} />
                      <span className={`text-[11px] font-bold uppercase tracking-wider ${order.status === "Cancelled"
                        ? "text-rose-700"
                        : order.status === "Disputed" || order.status === "Pending"
                          ? "text-slate-600"
                          : order.issue.isResolved ? "text-emerald-700" : "text-rose-700"
                        }`}>
                        {order.status === "Cancelled"
                          ? "Order Cancelled"
                          : order.issue.isResolved
                            ? "Issue Resolved"
                            : "Reported Issue"}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase">
                      {formatDate(order.issue.raisedAt)}
                    </span>
                  </div>
                  <div className={`p-4 rounded-xl border-l-[3px] ${order.status === "Cancelled"
                    ? "bg-white/50 border-rose-200"
                    : order.status === "Disputed" || order.status === "Pending"
                      ? "bg-white/50 border-slate-200"
                      : order.issue.isResolved
                        ? "bg-white/50 border-emerald-200"
                        : "bg-white/50 border-rose-200"
                    }`}>
                    <p className={`text-[13px] font-semibold italic leading-relaxed ${order.status === "Cancelled"
                      ? "text-slate-900"
                      : order.status === "Disputed" || order.status === "Pending"
                        ? "text-slate-700"
                        : order.issue.isResolved ? "text-slate-600" : "text-slate-900"
                      }`}>
                      "{order.issue.message}"
                    </p>
                  </div>
                </div>
              )}

              {/* ── Order Items ── */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <p className="text-md font-semibold text-[#000000]">
                    Order items{" "}
                    <span className="text-[#90A1B9] font-semibold">{(order.items || []).length}</span>
                  </p>
                </div>

                <div className="flex flex-col gap-4">
                  {(order.items || []).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-4 pb-4 border-b border-slate-100 last:border-0 last:pb-0"
                    >
                      {/* Image */}
                      <DiamondImage src={item.image} alt={item.title} />

                      {/* Details */}
                      <div className="flex-1 min-w-0 my-auto">
                        <p className="text-md font-medium text-[#000000]">
                          {item.title}
                        </p>
                        <p className="text-sm text-[#A6A7A9] font-medium mt-0.5">
                          {item.grading}
                        </p>
                        <div className="flex items-center gap-1 mt-1">
                          <span className="text-[12px] text-slate-400">stoneId:</span>
                          <span className="text-[12px] text-[#000000] font-medium">{item.stockId}</span>
                        </div>
                        <div className="mt-2">
                          <StatusBadge status={item.status} />
                        </div>
                        {/* Diamond extras */}
                        <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                          <span className="text-[11px] text-[#6B7E8F] bg-slate-100 px-2 py-0.5 rounded">Lab: {item.lab}</span>
                          <span className="text-[11px] text-[#6B7E8F] bg-slate-100 px-2 py-0.5 rounded">Growth: {item.growthType || "N/A"}</span>
                          <span className="text-[11px] text-[#6B7E8F] bg-slate-100 px-2 py-0.5 rounded">₹/ct: {item.pricePerCt.toLocaleString()}</span>
                          <span className="text-[11px] text-[#6B7E8F] bg-slate-100 px-2 py-0.5 rounded">📍 {item.location}</span>
                        </div>
                      </div>

                      {/* Right Details (Price & Qty) */}
                      <div className="text-right flex flex-col justify-center items-end my-auto gap-3">
                        <div className="flex flex-col items-end gap-0.5">
                          <p className="text-lg font-semibold text-[#000000]">₹{(Number(item.pricePerCt) * Number(item.carat) * Number(item.quantity)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                          <p className="text-xs font-medium text-[#A6A7A9]">Qty: {item.quantity}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ── Message ── */}
              {order.message && order.message.trim() !== "" && (
                <div className={`${order.status === "Cancelled" ? "bg-rose-50 border-rose-100" : "bg-slate-50 border-slate-200"} p-5 rounded-2xl border border-dashed`}>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Inquiry Message</p>
                  <p className="text-[13px] text-slate-600 italic leading-relaxed">
                    "{order.message}"
                  </p>
                </div>
              )}

              {/* ── Total ── */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <p className="text-xl font-medium text-[#90A1B9]">Total</p>
                <div className="flex justify-center items-center">
                  <span className="text-lg font-semibold text-[#000000]">₹{order.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  <span className="text-[12px] text-[#A6A7A9] ml-1.5 font-medium">Total Price</span>
                </div>
              </div>

              {/* ── Contacts ── */}
              <div className="pb-10">
                <p className="text-xl font-semibold text-slate-800 mb-3">Customer Details</p>
                <div className="flex flex-col gap-2.5">
                  {[
                    { label: "Name", value: order.customerName },
                    { label: "Company", value: order.companyName },
                    { label: "Email", value: order.contactEmail },
                    { label: "Phone", value: order.contactPhone },
                    { label: "Country", value: order.contactCountry },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex gap-4">
                      <span className="text-md text-[#90A1B9] w-24 shrink-0">{label}</span>
                      <span className="text-sm text-[#000000]">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
