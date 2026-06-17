import { type StockStatus } from "./stockInventory.types";

interface StatusBadgeProps {
  status: StockStatus;
}

const statusStyles: Record<StockStatus, string> = {
  Available: "bg-emerald-50 text-emerald-600 border border-emerald-200",
  "On-Hold":  "bg-amber-50  text-amber-600  border border-amber-200",
  Sold:       "bg-red-50    text-red-500    border border-red-200",
  "On-Memo":  "bg-blue-50   text-blue-500   border border-blue-200",
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={[
        `inline-flex items-center px-3 py-1 rounded-lg text-[12px] font-medium w-full justify-center`,
        statusStyles[status],
      ].join(" ")}
    >
      {status}
    </span>
  );
}
