import React from "react";
import type { Inquiry } from "./Data";

interface Props {
  status: Inquiry["status"];
}

const statusConfig: Record<
  Inquiry["status"],
  { bg: string; text: string; label: string }
> = {
  Available: { bg: "bg-green-50", text: "text-green-700", label: "Available" },
  "On-Hold": { bg: "bg-yellow-50", text: "text-yellow-600", label: "On-Hold" },
  Sold: { bg: "bg-red-50", text: "text-red-500", label: "Sold" },
};

const StatusBadge: React.FC<Props> = ({ status }) => {
  const config = statusConfig[status];
  return (
    <span
      className={`flex items-center justify-center px-3 py-1.5 rounded-lg text-xs w-full font-medium ${config.bg} ${config.text}`}
    >
      {config.label}
    </span>
  );
};

export default StatusBadge;