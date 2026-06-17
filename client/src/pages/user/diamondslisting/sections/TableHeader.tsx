import { ArrowUpDown } from "lucide-react";

export default function TableHeader() {
  const columns = [
    { key: "fav", label: "" },
    { key: "photo", label: "Photo" },
    { key: "supplier", label: "Supplier" },
    { key: "itemLoc", label: "Item Loc" },
    { key: "lab", label: "Lab" },
    { key: "shape", label: "Shape" },
    { key: "carat", label: "Carat" },
    { key: "color", label: "Color" },
    { key: "clarity", label: "Clarity" },
    { key: "cut", label: "Cut" },
    { key: "pol", label: "Pol" },
    { key: "sym", label: "Sym" },
    { key: "fluor", label: "Fluor" },
    { key: "disc", label: "Disc" },
    { key: "pct", label: "₹P/ct" },
    { key: "total", label: "Total" },
    { key: "depth", label: "Depth" },
    { key: "table", label: "Table" },
    { key: "measurement", label: "Meas" },
    { key: "ratio", label: "Ratio" },
    { key: "stoneNum", label: "Stone ID" },
  ];

  return (
    <thead className="bg-[#F7ECE9] text-[10px] sm:text-xs text-gray-700 whitespace-nowrap sticky top-0 z-10">
      <tr>
        {columns.map((col) => (
          <th
            key={col.key}
            className="p-2 border-b font-medium cursor-pointer hover:bg-[#ebd8d3] transition-colors group px-3"
          >
            <div className="flex items-center justify-between gap-1">
              <span>{col.label}</span>
              {col.label && <ArrowUpDown className="w-3 h-3 text-gray-400 group-hover:text-gray-700" />}
            </div>
          </th>
        ))}
      </tr>
    </thead>
  );
}