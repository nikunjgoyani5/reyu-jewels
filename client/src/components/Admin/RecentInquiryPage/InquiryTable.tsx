import { useState, useMemo } from "react";
import type { InquiryItem, InquiryStatus } from "./recentInquiry.types";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  type SortingState,
} from "@tanstack/react-table";

interface InquiryTableProps {
  data: InquiryItem[];
  pageCount: number;
  pageIndex: number;
  onPageChange: (newPageIndex: number) => void;
  onRowClick: (item: InquiryItem) => void;
  onStatusChange: (id: string, status: InquiryStatus) => void;
  onUploadInvoice: (id: string, file: File) => void;
  pageSize?: number;
  onPageSizeChange?: (newPageSize: number) => void;
  totalRecords?: number;
}


const columnHelper = createColumnHelper<InquiryItem>();

export default function InquiryTable({
  data,
  pageCount,
  pageIndex,
  onPageChange,
  onRowClick,
  onStatusChange,
  onUploadInvoice,
  pageSize = 10,
  onPageSizeChange,
  totalRecords = 0,
}: InquiryTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const columns = useMemo(() => [
    columnHelper.accessor("inquiryId", {
      header: "Inquiry ID",
      cell: (info) => <div className=" font-medium text-[#000000] text-center">{info.getValue()}</div>,
    }),
    columnHelper.accessor("customerName", {
      header: "Customer",
      cell: (info) => {
        const row = info.row.original;
        return (
          <div className="flex flex-col items-center justify-center">
            <span className="text-[#45556C] font-medium">{info.getValue() || "-"}</span>
            {row.companyName && <span className="text-[11px] text-slate-400">{row.companyName}</span>}
          </div>
        );
      },
    }),
    columnHelper.accessor((row) => row.clientId?.profileId?.contactNo || "-", {
      id: "mobileNumber",
      header: "Mobile Number",
      cell: (info) => <div className="text-[#45556C] text-center">{info.getValue()}</div>,
    }),
    columnHelper.accessor((row) => row.totalDiamonds || row.items?.length || 0, {
      id: "itemsCount",
      header: "Diamonds",
      cell: (info) => <div className="font-medium text-[#000000] text-center">{info.getValue()}</div>,
    }),
    columnHelper.accessor("totalAmount", {
      header: "Total Amount",
      cell: (info) => <div className="font-medium text-[#000000] text-center">₹{(info.getValue() || 0).toLocaleString()}</div>,
    }),
    columnHelper.accessor((row) => row.orderDate || row.createdAt, {
      id: "date",
      header: "Date",
      cell: (info) => {
        const val = info.getValue() as string;
        const parsed = val ? new Date(val).toLocaleDateString("en-GB", { day: 'numeric', month: 'short', year: 'numeric' }) : "-";
        return <div className="text-[#000000] text-center">{parsed}</div>;
      },
    }),
  ], []);

  const tableObj = useReactTable({
    data,
    columns,
    state: { sorting, pagination: { pageIndex, pageSize } },
    onSortingChange: setSorting,
    onPaginationChange: (updater) => {
      const newState = typeof updater === "function"
        ? updater({ pageIndex, pageSize })
        : updater;
      if (newState.pageIndex !== pageIndex) {
        onPageChange(newState.pageIndex);
      }
      if (newState.pageSize !== pageSize && onPageSizeChange) {
        onPageSizeChange(newState.pageSize);
      }
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true,
    pageCount: pageCount > 0 ? pageCount : 1,
  });

  const totalPageCount = pageCount > 0 ? pageCount : 1;

  return (
    <div
      className="overflow-x-hidden overflow-y-auto font-poppins relative custom-scrollbar  "
      style={{ maxHeight: "calc(100vh - 50px)" }}
    >
      <table className="w-full border-collapse">
        <thead className="sticky top-0 z-20 bg-[#F8F9FC] shadow-sm">
          <tr>
            {tableObj.getHeaderGroups().map((headerGroup) =>
              headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  onClick={header.column.getToggleSortingHandler()}
                  className={`py-3.5 px-4 text-sm font-medium text-[#90A1B9] whitespace-nowrap text-center ${header.column.getCanSort() ? "cursor-pointer select-none hover:text-slate-700 transition-colors group" : ""
                    }`}
                  style={{ borderBottom: "1px solid #f1f5f9" }}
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
              ))
            )}
          </tr>
        </thead>

        <tbody className="bg-white h-scren">
          {tableObj.getRowModel().rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="py-12 text-center text-[13px] text-slate-400">
                No inquiries found.
              </td>
            </tr>
          ) : (
            tableObj.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                onClick={() => onRowClick(row.original)}
                className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors text-center font-poppins cursor-pointer"
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="py-4 px-4 text-md whitespace-nowrap">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Pagination Controls — always show when there is data */}
      {data.length > 0 && (
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-[#F8F9FC] sticky bottom-0 z-20">
          <div className="text-[13px] text-slate-500 font-medium flex items-center gap-4">
            <div>
              Page <span className="font-semibold text-slate-700">{pageIndex + 1}</span> of{" "}
              <span className="font-semibold text-slate-700">{totalPageCount}</span>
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
                onClick={() => onPageChange(pageIndex - 1)}
                disabled={pageIndex === 0}
                className="px-3 py-1.5 rounded-md border border-slate-200 bg-white text-[13px] font-semibold text-[#45556C] hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Previous
              </button>
              <button
                onClick={() => onPageChange(pageIndex + 1)}
                disabled={pageIndex >= totalPageCount - 1}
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