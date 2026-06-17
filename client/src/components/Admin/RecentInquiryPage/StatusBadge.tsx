import * as React from "react";
import { type InquiryStatus } from "./recentInquiry.types";

const statusConfig: Record<
  string,
  { bg: string; text: string; dot: string; border: string }
> = {
  Available: {
    bg: "bg-emerald-50/80",
    text: "text-emerald-700",
    dot: "bg-emerald-500",
    border: "border-emerald-100",
  },
  Confirmed: {
    bg: "bg-emerald-50/80",
    text: "text-emerald-700",
    dot: "bg-emerald-500",
    border: "border-emerald-100",
  },
  "On-Hold": {
    bg: "bg-amber-50/80",
    text: "text-amber-700",
    dot: "bg-amber-500",
    border: "border-amber-100",
  },
  Pending: {
    bg: "bg-slate-50/80",
    text: "text-slate-600",
    dot: "bg-slate-400",
    border: "border-slate-100",
  },
  Disputed: {
    bg: "bg-slate-50/80",
    text: "text-slate-600",
    dot: "bg-slate-400",
    border: "border-slate-100",
  },
  Sold: {
    bg: "bg-rose-50/80",
    text: "text-rose-700",
    dot: "bg-rose-500",
    border: "border-rose-100",
  },
  Rejected: {
    bg: "bg-rose-50/80",
    text: "text-rose-700",
    dot: "bg-rose-500",
    border: "border-rose-100",
  },
  Cancelled: {
    bg: "bg-rose-50/80",
    text: "text-rose-700",
    dot: "bg-rose-500",
    border: "border-rose-100",
  },
  "On-Memo": {
    bg: "bg-indigo-50/80",
    text: "text-indigo-700",
    dot: "bg-indigo-500",
    border: "border-indigo-100",
  },
  Ordered: {
    bg: "bg-indigo-50/80",
    text: "text-indigo-700",
    dot: "bg-indigo-500",
    border: "border-indigo-100",
  },
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export default function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const cfg = statusConfig[status] || statusConfig.Available;

  return (
    <div
      className={`inline-flex items-center justify-center gap-2 w-[102px] h-[33px] rounded-lg text-[10px] font-bold tracking-wider uppercase border transition-all duration-300 hover:scale-[1.02] ${cfg.bg} ${cfg.text} ${cfg.border} ${className}`}
    >
      <div className="relative flex items-center justify-center shrink-0">
        <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
        <span className={`absolute w-1.5 h-1.5 rounded-full ${cfg.dot} animate-ping opacity-40`} />
      </div>
      <span className="truncate">{status}</span>
    </div>
  );
}
