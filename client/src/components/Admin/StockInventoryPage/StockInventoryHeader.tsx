import { Link } from "react-router-dom";

function ImportIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
      <path d="M14 2v5a1 1 0 0 0 1 1h5" />
      <path d="m14.5 12.5-5 5" />
      <path d="m9.5 12.5 5 5" />
    </svg>
  );
}

function AddManualIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 11V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1" />
      <path d="M14 2v5a1 1 0 0 0 1 1h5" />
      <path d="M2 15h10" />
      <path d="m9 18 3-3-3-3" />
    </svg>
  );
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface StockInventoryHeaderProps {
  onImportExcel: () => void;
  // onAddManual: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function StockInventoryHeader({
  onImportExcel,
  // onAddManual,
}: StockInventoryHeaderProps) {

  return (
    <div className="flex items-start justify-between mb-5">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold text-black">Stock Inventory</h1>
        <p className="text-[13px] text-[#A6A7A9] mt-0.5">
          Manage and track your premium diamond collection.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2.5">
        {/* Import Excel */}
        <button
          onClick={onImportExcel}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg
                     bg-[#b8924a] text-white text-[13px] font-medium
                     border-none cursor-pointer transition-colors hover:bg-[#a07840]"
        >
          <ImportIcon />
          Import Excel
        </button>

        {/* Add Manual Stock */}
        <Link
          to="/admin/stock/add"
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg
                     bg-white text-slate-600 text-[13px] font-medium
                     border-2 border-[#E2E8F0] cursor-pointer transition-colors hover:bg-slate-50 no-underline"
        >
          <AddManualIcon />
          Add Manual Stock
        </Link>
      </div>
    </div>
  );
}