import React from "react";
import { X, Diamond, User, Mail, Phone, Globe, BadgeCheck, Building2 } from "lucide-react";
import { useAppSelector } from "../../../hooks/reduxHooks";
import {
  Section, SectionHeading, InfoBox, StatCard, StoneCard,
  FooterStat, TotalPill, buildMeasurement
} from "../components/DetailComponents";

/* ─── Types ─────────────────────────────────────── */
interface RequestDetailsProps {
  inquiryId: string;
  onClose: () => void;
}

/* ─── Component ──────────────────────────────────── */
export default function RequestDetails({ inquiryId, onClose }: RequestDetailsProps) {
  const { selectedInquiry, loading } = useAppSelector((s) => s.recentInquiry);

  const id = selectedInquiry?.inquiryId ?? selectedInquiry?.orderId ?? inquiryId;
  const dateStr = (selectedInquiry as any)?.inquiryDate ?? (selectedInquiry as any)?.orderDate;
  const dateLabel = dateStr
    ? new Date(dateStr).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })
    : null;

  const totalWeight = (selectedInquiry?.items ?? []).reduce(
    (acc, curr) =>
      acc + ((Number((curr.diamondId as any)?.data?.carat) || Number((curr.diamondId as any)?.carat) || 0) * (curr.quantity || 1)),
    0
  );
  const totalQty = (selectedInquiry?.items ?? []).reduce((acc, curr) => acc + (curr.quantity || 0), 0);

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
                <Diamond size={22} className="text-white" />
              </div> */}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-xl font-bold text-stone-900 leading-tight tracking-tight">Inquiry Details</h1>
                  <span className="shrink-0 px-3 py-1 bg-[#70563F]/10 text-[#70563F] text-xs font-semibold rounded-full border border-[#70563F]/20 truncate max-w-45">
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
        {loading && !selectedInquiry ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4">
            <div className="w-12 h-12 border-[3px] border-stone-200 border-t-[#70563F] rounded-full animate-spin" />
            <p className="text-base font-semibold text-stone-400 tracking-wide">Loading details…</p>
          </div>
        ) : selectedInquiry ? (
          <>
            <div
              className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-5"
              style={{ scrollbarWidth: "thin", scrollbarColor: "#d6d3d1 transparent" }}
            >

              {/* ── Customer Profile ── */}
              <Section icon={<User size={16} className="text-[#70563F]" />} title="Customer Profile">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-5">
                  <InfoBox icon={<User size={14} />} label="Full Name" value={selectedInquiry.customerInfo?.fullName || (selectedInquiry.clientId as any)?.fullName || "N/A"} />
                  <InfoBox icon={<Building2 size={14} />} label="Company" value={selectedInquiry.customerInfo?.companyName || "N/A"} />
                  <InfoBox icon={<Mail size={14} />} label="Email" value={selectedInquiry.customerInfo?.email || (selectedInquiry.clientId as any)?.email || "N/A"} />
                  <InfoBox icon={<Phone size={14} />} label="Phone" value={selectedInquiry.customerInfo?.phone || "N/A"} />
                  <InfoBox icon={<Globe size={14} />} label="Country" value={selectedInquiry.customerInfo?.country || "N/A"} />
                  <InfoBox icon={<BadgeCheck size={14} />} label="Total Valuation" value={`₹${(selectedInquiry.totalAmount || 0).toLocaleString()}`} highlight />
                </div>
              </Section>

              {/* ── Stats Row ── */}
              <div className="grid grid-cols-3 gap-3">
                <StatCard label="Stones" value={String(selectedInquiry.items?.length || 0)} />
                <StatCard label="Total Weight" value={`${totalWeight.toFixed(2)} CT`} />
                <StatCard label="Total Qty" value={String(totalQty)} accent />
              </div>

              {/* ── Section Heading ── */}
              <SectionHeading
                icon={<Diamond size={15} className="text-[#70563F] shrink-0" />}
                title="Stone Specifications"
                meta={`${selectedInquiry.items?.length || 0} items`}
              />

              {/* ── Stone Cards ── */}
              <div className="space-y-4">
                {selectedInquiry.items?.map((item, idx) => {
                  const d = ((item.diamondId as any)?.data ?? item.diamondId ?? {}) as Record<string, any>;
                  return (
                    <StoneCard
                      key={(item as any)._id ?? idx}
                      idx={idx}
                      d={d}
                      item={item}
                      measureStr={buildMeasurement(d)}
                      certUrl={d.certificateUrl ?? d.certUrl}
                      priceKey="inquiry"
                    />
                  );
                })}
              </div>
            </div>

            {/* ══════════ FOOTER ══════════ */}
            <footer className="shrink-0 bg-white border-t border-stone-100 px-5 sm:px-7 py-5">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-5 sm:gap-4">
                {/* Left side stats */}
                <div className="flex items-center gap-5 sm:gap-6 bg-stone-50/50 px-5 py-3 rounded-2xl border border-stone-100/50">
                  <FooterStat label="Items" value={String(selectedInquiry.items?.length || 0)} />
                  <div className="w-px h-8 bg-stone-200" />
                  <FooterStat label="Weight" value={`${totalWeight.toFixed(2)} CT`} />
                  <div className="w-px h-8 bg-stone-200" />
                  <FooterStat label="Qty" value={String(totalQty)} />
                </div>

                {/* Right side Actions + Total */}
                <div className="flex items-center gap-4 w-full sm:w-auto justify-center sm:justify-end">
                  <TotalPill amount={selectedInquiry.totalAmount || 0} label="Verified Estimate" />
                </div>
              </div>
            </footer>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-base font-semibold text-stone-400">Failed to load inquiry details.</p>
          </div>
        )}
      </div>
    </div>
  );
}