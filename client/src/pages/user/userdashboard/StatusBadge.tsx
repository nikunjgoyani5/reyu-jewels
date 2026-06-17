import React from "react";

type Status = "Pending" | "Processing" | "Confirmed" | "Cancelled" | "Completed" | "Shipped" | "Delivered";

const statusConfig: Record<Status, { bg: string; text: string; dot: string; label: string }> = {
  Pending: { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-400", label: "Pending" },
  Processing: { bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-500", label: "Processing" },
  Confirmed: { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500", label: "Confirmed" },
  Cancelled: { bg: "bg-red-50", text: "text-red-600", dot: "bg-red-400", label: "Cancelled" },
  Completed: { bg: "bg-slate-50", text: "text-slate-600", dot: "bg-slate-400", label: "Completed" },
  Shipped: { bg: "bg-indigo-50", text: "text-indigo-700", dot: "bg-indigo-500", label: "Shipped" },
  Delivered: { bg: "bg-teal-50", text: "text-teal-700", dot: "bg-teal-500", label: "Delivered" },
};

interface StatusBadgeProps {
  status: Status;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const cfg = statusConfig[status] ?? { bg: "bg-gray-50", text: "text-gray-600", dot: "bg-gray-400", label: status };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.bg} ${cfg.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
};

export default StatusBadge;
