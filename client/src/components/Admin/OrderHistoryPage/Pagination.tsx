import { type Table } from "@tanstack/react-table";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps<T> {
  table: Table<T>;
}

export default function Pagination<T>({ table }: PaginationProps<T>) {
  const { pageIndex } = table.getState().pagination;
  const pageCount = table.getPageCount();
  const totalRows = table.getFilteredRowModel().rows.length;

  const pages = Array.from({ length: pageCount }, (_, i) => i);

  return (
    <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
      {/* Info */}
      <p className="text-[13px] text-slate-400">
        Page{" "}
        <span className="font-semibold text-slate-600">{pageIndex + 1}</span>{" "}
        of{" "}
        <span className="font-semibold text-slate-600">{pageCount}</span>
        <span className="mx-2 text-slate-200">·</span>
        <span className="text-slate-400">{totalRows} total orders</span>
      </p>

      {/* Buttons */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
          className="inline-flex items-center gap-1 text-[13px] font-medium px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 shadow-sm cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Previous
        </button>

        {pages.map((i) => (
          <button
            key={i}
            onClick={() => table.setPageIndex(i)}
            className={`w-8 h-8 text-[13px] font-medium rounded-lg border transition-all duration-150 cursor-pointer ${
              pageIndex === i
                ? "bg-slate-900 border-slate-900 text-white shadow-md"
                : "bg-white border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50"
            }`}
          >
            {i + 1}
          </button>
        ))}

        <button
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
          className="inline-flex items-center gap-1 text-[13px] font-medium px-3 py-1.5 rounded-lg border border-slate-900 bg-slate-900 text-white hover:bg-slate-700 hover:border-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 shadow-sm cursor-pointer"
        >
          Next
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
