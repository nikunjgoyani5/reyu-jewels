import React from "react";
import { X, Download, Eye, User, Building2, Diamond, MessageSquare, AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { useAppSelector } from "../../../hooks/reduxHooks";
import { raiseIssueRequest } from "../../../redux/orderhistory/orderhistorySlice";
import {
  Section, SectionHeading, InfoBox, StatCard, StoneCard,
  FooterStat, TotalPill, buildMeasurement
} from "../components/DetailComponents";
import { downloadFile } from "../../../utils/download";

/* ─── Helpers ───────────────────────────────────── */
const StatusBadge = ({ status }: { status?: string }) => {
  if (!status) return null;
  const s = status.toLowerCase();
  const isConfirmed = s === "confirmed";
  const isCancelled = s === "cancelled";

  return (
    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
      isConfirmed ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
      isCancelled ? "bg-rose-50 text-rose-700 border-rose-100" :
      "bg-stone-50 text-stone-600 border-stone-100"
    }`}>
      {status}
    </span>
  );
};

/* ─── Types ─────────────────────────────────────── */
interface OrderDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

/* ─── Component ──────────────────────────────────── */
const OrderDetailDrawer: React.FC<OrderDetailDrawerProps> = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const { selectedOrder, loading, error, issueLoading, issueSuccess } = useAppSelector((s) => (s as any).orderHistory);
  const { user } = useAppSelector((s) => (s as any).auth || { user: null });
  const [issueMessage, setIssueMessage] = React.useState("");
  const [issueMessageError, setIssueMessageError] = React.useState("");

  if (!isOpen) return null;

  const id = selectedOrder?.orderId ?? "N/A";
  const dateStr = selectedOrder?.soldAt ?? selectedOrder?.createdAt;
  const dateLabel = dateStr
    ? new Date(dateStr).toLocaleDateString("en-US", {
      day: "numeric", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    })
    : null;

  const totalWeight = (selectedOrder?.items ?? []).reduce(
    (acc: number, curr: any) =>
      acc + ((Number((curr.diamond as any)?.data?.carat) || Number((curr.diamond as any)?.carat) || 0) * (curr.quantity || 1)),
    0
  );
  const totalQty = (selectedOrder?.items ?? []).reduce((acc: number, curr: any) => acc + (curr.quantity || 0), 0);

  const customerName = selectedOrder?.client?.profileId?.fullName ||
    (selectedOrder?.client as any)?.fullName ||
    selectedOrder?.customerInfo?.fullName ||
    user?.fullName ||
    "N/A";

  return (
    <div className="fixed inset-0 z-100 flex justify-end font-['Poppins',sans-serif]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px] animate-in fade-in duration-200 cursor-pointer"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="relative z-10 w-full max-w-175 h-full bg-[#F7F6F3] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-300">

        {/* ══════════ HEADER ══════════ */}
        <header className="shrink-0 bg-white border-b border-stone-100 px-5 sm:px-7 py-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-4 min-w-0">
              {/* <div className="shrink-0 w-12 h-12 rounded-2xl bg-[#70563F] flex items-center justify-center shadow-lg shadow-[#70563F]/25">
                <Package size={22} className="text-white" />
              </div> */}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-xl font-bold text-stone-900 leading-tight tracking-tight">Order Details</h1>
                  <StatusBadge status={selectedOrder?.status} />
                  <span className="shrink-0 px-3 py-1 bg-[#70563F]/10 text-[#70563F] text-xs font-semibold rounded-full border border-[#70563F]/20 truncate max-w-[180px]">
                    {id}
                  </span>
                </div>
                {dateLabel && <p className="text-sm text-stone-400 font-medium mt-1">{dateLabel}</p>}
              </div>
            </div>
            <button
              onClick={onClose}
              className="shrink-0 w-10 h-10 flex items-center justify-center rounded-xl text-stone-400 hover:text-stone-800 hover:bg-stone-100 active:scale-95 transition-all cursor-pointer"
            >
              <X size={22} />
            </button>
          </div>
        </header>

        {/* ══════════ BODY ══════════ */}
        {loading && !selectedOrder ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4">
            <div className="w-12 h-12 border-[3px] border-stone-200 border-t-[#70563F] rounded-full animate-spin" />
            <p className="text-base font-semibold text-stone-400 tracking-wide">Loading order…</p>
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 p-10 text-center">
            <p className="text-base text-red-500 font-semibold">{error}</p>
            <button
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-semibold bg-stone-100 rounded-xl text-stone-600 hover:bg-stone-200 transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        ) : selectedOrder ? (
          <>
            <div
              className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-5"
              style={{ scrollbarWidth: "thin", scrollbarColor: "#d6d3d1 transparent" }}
            >

              {/* ── Customer Profile ── */}
              <Section icon={<User size={16} className="text-[#70563F]" />} title="Customer Profile">
                <div className="p-5">
                  <InfoBox icon={<User size={14} />} label="Full Name" value={customerName} />
                </div>
              </Section>

              {/* ── Supplier Info ── */}
              <Section icon={<Building2 size={16} className="text-[#70563F]" />} title="Supplier Information">
                <div className="p-5">
                  <InfoBox
                    icon={<Building2 size={14} />}
                    label="Supplier Name"
                    value={selectedOrder.supplierInformation?.fullName || selectedOrder.supplier || "Reyu Jewels"}
                  />
                </div>
              </Section>

              {/* ── Summary Stats ── */}
              <div className="grid grid-cols-3 gap-3">
                <StatCard label="Stones" value={String(selectedOrder.items?.length || 0)} />
                <StatCard label="Total Weight" value={`${totalWeight.toFixed(2)} CT`} />
                <StatCard label="Total Qty" value={String(totalQty)} accent />
              </div>

              {/* ── Diamond Manifest ── */}
              <SectionHeading
                icon={<Diamond size={15} className="text-[#70563F] shrink-0" />}
                title="Diamond Manifest"
                meta={`${selectedOrder.items?.length || 0} items`}
              />

              <div className="space-y-4">
                {selectedOrder.items?.map((item: any, idx: number) => {
                  const d = ((item.diamond as any)?.data ?? item.diamond ?? {}) as Record<string, any>;
                  const diamondId = (item.diamond as any)?._id || (item.diamond as any)?.id || item.diamondId;

                  // Find status from nested inquiry object
                  const inquiryItems = (selectedOrder.inquiry as any)?.items || [];
                  const inquiryItem = inquiryItems.find((i: any) =>
                    (i.diamondId === diamondId || (i.diamondId as any)?._id === diamondId)
                  );
                  const status = inquiryItem?.status;

                  return (
                    <StoneCard
                      key={(item as any)._id ?? idx}
                      idx={idx}
                      d={d}
                      item={{ ...item, status }}
                      measureStr={buildMeasurement(d)}
                      certUrl={d.certificateUrl ?? d.certUrl}
                      priceKey="order"
                    />
                  );
                })}
              </div>

              {/* ── Raise Issue Section ── */}
              <Section 
                icon={<MessageSquare size={16} className="text-[#70563F]" />} 
                title="Report an Issue"
              >
                <div className="p-5 space-y-4">
                  {selectedOrder.issue?.message ? (
                    selectedOrder.issue.isResolved ? (
                      <div className="flex items-start gap-3 p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-bold text-emerald-800">Issue Resolved</p>
                          <p className="text-[13px] text-emerald-700 mt-0.5 font-medium leading-relaxed">
                            The admin has reviewed and resolved this issue. Thank you for your patience.
                          </p>
                          {selectedOrder.issue.message && (
                            <div className="mt-2 text-sm text-stone-500 italic border-l-2 border-stone-200 pl-3">
                              "{selectedOrder.issue.message}"
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start gap-3 p-4 bg-amber-50 rounded-xl border border-amber-100">
                        <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-bold text-amber-800">Issue Raised</p>
                          <p className="text-[13px] text-amber-700 mt-0.5 font-medium leading-relaxed">
                            Your issue has been reported. Our admin team will review it and get back to you shortly.
                          </p>
                          {selectedOrder.issue?.message && (
                            <div className="mt-2 text-sm text-red-600 italic border-l-2 border-red-500 pl-3 font-semibold">
                              "{selectedOrder.issue?.message}"
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  ) : (
                    <div className="space-y-3">
                      <p className="text-[13px] text-stone-500 font-medium">
                        Describe the problem or question you have about this order.
                      </p>
                      <textarea
                        value={issueMessage}
                        onChange={(e) => {
                          const val = e.target.value;
                          setIssueMessage(val);
                          if (val.length >= 10 && val.length <= 1000) {
                            setIssueMessageError("");
                          } else if (val.length > 0) {
                            setIssueMessageError(val.length < 10 ? "Message must be at least 10 characters." : "Message too long (max 1000).");
                          } else {
                            setIssueMessageError("");
                          }
                        }}
                        placeholder="Type your message here..."
                        disabled={issueLoading}
                        className={`w-full h-28 p-4 rounded-xl border text-sm focus:ring-2 focus:ring-[#70563F]/20 focus:border-[#70563F] outline-none transition-all resize-none bg-white placeholder:text-stone-300 font-medium ${
                          issueMessageError ? "border-red-500 bg-red-50/10" : "border-stone-200"
                        }`}
                      />
                      <div className="flex items-center justify-between px-1">
                        <p className={`text-[11px] font-bold uppercase tracking-wider ${issueMessageError ? "text-red-500" : "text-stone-400"}`}>
                          {issueMessageError ? issueMessageError : "Minimum 10 characters required"}
                        </p>
                        <p className={`text-[11px] font-bold transition-colors ${
                          issueMessage.length > 1000 ? "text-red-500" : issueMessage.length >= 10 ? "text-[#70563F]" : "text-stone-400"
                        }`}>
                          {issueMessage.length} / 1000
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          if (issueMessage.length < 10) {
                            setIssueMessageError("Message must be at least 10 characters.");
                            toast.error("Message too short. Please provide more detail (min 10 chars).");
                            return;
                          }
                          if (issueMessage.length > 1000) {
                            setIssueMessageError("Message too long (max 1000 characters).");
                            toast.error("Message too long. Please shorten your message.");
                            return;
                          }
                          dispatch(raiseIssueRequest({ orderId: selectedOrder._id, message: issueMessage }));
                        }}
                        disabled={issueLoading || issueMessage.length < 1 && !issueMessage.trim()}
                        className={`w-full py-3.5 rounded-xl text-sm font-bold shadow-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2
                          ${issueLoading || (issueMessage.length < 1 && !issueMessage.trim())
                            ? 'bg-stone-100 text-stone-400 cursor-not-allowed shadow-none' 
                            : 'bg-stone-800 text-white hover:bg-stone-900 shadow-stone-200 cursor-pointer'
                          }
                        `}
                      >
                        {issueLoading ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            <MessageSquare className="w-4 h-4" />
                            Submit Issue
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </Section>
            </div>

            {/* ══════════ FOOTER ══════════ */}
            <footer className="shrink-0 bg-white border-t border-stone-100 px-5 sm:px-7 py-5">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-5 sm:gap-4">
                {/* Left side stats */}
                <div className="flex items-center gap-5 sm:gap-6 bg-stone-50/50 px-5 py-3 rounded-2xl border border-stone-100/50">
                  <FooterStat label="Items" value={String(selectedOrder.items?.length || 0)} />
                  <div className="w-px h-8 bg-stone-200" />
                  <FooterStat label="Weight" value={`${totalWeight.toFixed(2)} CT`} />
                  <div className="w-px h-8 bg-stone-200" />
                  <FooterStat label="Qty" value={String(totalQty)} />
                </div>

                {/* Right side Actions + Total */}
                <div className="flex items-center gap-4 w-full sm:w-auto justify-center sm:justify-end">
                  {selectedOrder.invoiceFile && (
                    <div className="flex items-center gap-2">
                      {/* View Button */}
                      <a
                        href={selectedOrder.invoiceFile}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 w-12 h-12 flex items-center justify-center bg-white text-stone-600 rounded-2xl hover:bg-stone-50 border border-stone-200 transition-all active:scale-95 shadow-sm group cursor-pointer"
                        title="View Invoice"
                      >
                        <Eye size={20} className="group-hover:scale-110 transition-transform" />
                      </a>
                      {/* Download Button */}
                      <button
                        onClick={() => {
                          const url = selectedOrder.invoiceFile!;
                          // Extract extension from URL, removing query params if any
                          const extension = url.split("?")[0].split(".").pop() || "pdf";
                          const fileName = `Invoice-${selectedOrder.orderId || "Order"}.${extension}`;
                          downloadFile(url, fileName);
                        }}
                        className="shrink-0 w-12 h-12 flex items-center justify-center bg-white text-emerald-600 rounded-2xl hover:bg-emerald-50 border border-stone-200 hover:border-emerald-100 transition-all active:scale-95 shadow-sm group cursor-pointer"
                        title="Download Invoice"
                      >
                        <Download size={20} className="group-hover:scale-110 transition-transform" />
                      </button>
                    </div>
                  )}
                  <TotalPill amount={selectedOrder.totalAmount || 0} label="Cleared & Verified" />
                </div>
              </div>
            </footer>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default OrderDetailDrawer;