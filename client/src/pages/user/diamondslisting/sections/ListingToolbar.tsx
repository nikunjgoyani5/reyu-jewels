import { ArrowLeft, Download, Save } from "lucide-react";

export default function ListingToolbar() {
  return (
    <div className="flex items-center justify-between bg-white border p-3 rounded-md mb-3">

      <div className="flex items-center gap-3">
        <button className="flex items-center gap-1 text-sm">
          <ArrowLeft size={16} />
          Go Back
        </button>

        <button className="btn">Make Memo</button>
      </div>

      <div className="flex items-center gap-3">

        <button className="btn">Save Search</button>

        <button className="btn">Compare Stones</button>

        <button className="btn flex items-center gap-1">
          <Download size={16} />
          Export
        </button>

      </div>
    </div>
  );
}