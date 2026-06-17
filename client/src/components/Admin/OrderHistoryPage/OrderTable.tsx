import { useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  getSortedRowModel,
  type SortingState,
  type ColumnDef,
} from "@tanstack/react-table";

interface OrderTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  totalPages?: number;
  currentPage?: number;
  onPageChange?: (page: number) => void;
  onRowClick?: (row: T) => void;
  loading?: boolean;
  pageSize?: number;
  onPageSizeChange?: (newPageSize: number) => void;
  totalRecords?: number;
}

export default function OrderTable<T>({ 
  data, 
  columns, 
  totalPages = 1, 
  currentPage = 1, 
  onPageChange,
  onRowClick,
  loading = false,
  pageSize = 10,
  onPageSizeChange,
  totalRecords = 0
}: OrderTableProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter, pagination: { pageIndex: currentPage - 1, pageSize } },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: (updater) => {
      const newState = typeof updater === "function"
        ? updater({ pageIndex: currentPage - 1, pageSize })
        : updater;
      if (newState.pageSize !== pageSize && onPageSizeChange) {
        onPageSizeChange(newState.pageSize);
      }
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true, // Server-side pagination
  });

  return (
    <div className="flex flex-col rounded-lg border border-slate-100 overflow-hidden scroll relative"
       style={{ maxHeight: "calc(100vh - 50px)" }}
    >
      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 bg-white/50 z-20 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-[#b8924a] border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-auto flex-1">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 z-10 bg-[#F8F9FC] shadow-sm">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="bg-[#F8F9FC] border-b border-slate-100">
                {hg.headers.map((header) => (
                  <th
                    key={header.id}
                    onClick={header.column.getToggleSortingHandler()}
                    className={`group py-3.5 px-2 font-medium text-[#90A1B9] whitespace-nowrap text-sm text-center ${header.column.getCanSort() ? "cursor-pointer select-none hover:text-slate-700 transition-colors title" : ""
                      }`}
                    title={header.column.getCanSort() ? "Click to sort" : ""}
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                      {{
                        asc: <span className="text-[10px] text-[#45556C]">▲</span>,
                        desc: <span className="text-[10px] text-[#45556C]">▼</span>,
                      }[header.column.getIsSorted() as string] ?? (header.column.getCanSort() ? <span className="text-[10px] text-slate-300 opacity-0 group-hover:opacity-100">↕</span> : null)}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody className="bg-white">
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-12 text-center text-[13px] text-slate-400">
                  {loading ? "Loading orders..." : "No orders found."}
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => onRowClick?.(row.original)}
                  className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60 transition-colors text-center font-poppins cursor-pointer"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="py-4 px-4 text-md whitespace-nowrap text-center">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {/* {totalPages > 1 && ( */}
      { (
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-[#F8F9FC]">
          <div className="text-[13px] text-slate-500 font-medium flex items-center gap-4">
            <div>
              Page <span className="font-semibold text-slate-700">{currentPage}</span> of{" "}
              <span className="font-semibold text-slate-700">{totalPages}</span>
            </div>
            {totalRecords > 0 && (
              <div className="pl-4 border-l border-slate-200">
                Total Records: <span className="font-semibold text-[#b8924a]">{totalRecords}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-[13px] text-slate-500">Show:</span>
              <select
                value={pageSize}
                onChange={(e) => onPageSizeChange && onPageSizeChange(Number(e.target.value))}
                className="px-2 py-1 rounded border border-slate-200 bg-white text-[13px] font-medium text-slate-700 outline-none focus:border-[#b8924a] cursor-pointer"
              >
                {[10, 25, 50, 100].map(size => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onPageChange?.(currentPage - 1)}
                disabled={currentPage <= 1 || loading}
                className="px-3 py-1.5 rounded-md border border-slate-200 bg-white text-[13px] font-semibold text-[#45556C] hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Previous
              </button>
              <button
                onClick={() => onPageChange?.(currentPage + 1)}
                disabled={currentPage >= totalPages || loading}
                className="px-3 py-1.5 rounded-md border border-slate-200 bg-white text-[13px] font-semibold text-[#45556C] hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

