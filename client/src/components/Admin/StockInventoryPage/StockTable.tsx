import { useState, useEffect, useMemo, useCallback } from "react";
import { type StockItem, type StockStatus } from "./stockInventory.types";
import InquiryStatusDropdown from "./StockStatusDropdown";
import StockActionDropdown from "./StockActionDropdown";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  type SortingState,
} from "@tanstack/react-table";
import { updateDiamondStatusRequest } from "../../../redux/diamond/diamondSlice";
import { useDispatch } from "react-redux";

interface StockTableProps {
  data: StockItem[];
  onAction: (id: string, action: string) => void;
  // Pagination props for server-side logic
  pageCount?: number;
  pageIndex?: number;
  onPageChange?: (newPageIndex: number) => void;
  pageSize?: number;
  onPageSizeChange?: (newPageSize: number) => void;
  totalRecords?: number;
  // bare=true → skips the overflow wrapper (use inside modal where parent scrolls)
  bare?: boolean;
}



const columnHelper = createColumnHelper<StockItem>();

export default function StockTable({
  data,
  onAction,
  pageCount = 0,
  pageIndex = 0,
  onPageChange,
  pageSize = 10,
  onPageSizeChange,
  totalRecords = 0,
  bare = false
}: StockTableProps) {
  const [items, setItems] = useState(data);
  const [sorting, setSorting] = useState<SortingState>([]);
  const dispatch = useDispatch();

  // Sync internal state with external data prop when data changes (e.g. loading more rows)
  useEffect(() => {
    setItems(data);
  }, [data]);

  const handleStatusChange = useCallback((id: string, newStatus: StockStatus) => {
    const currentItem = items.find((item) => item.id === id);
    if (currentItem?.status === newStatus) return;

    // setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item)));
    dispatch(updateDiamondStatusRequest({ id, status: newStatus }));
  }, [items, dispatch]);

  const columns = useMemo(() => [
    columnHelper.accessor("stoneId", {
      header: "Stone ID",
      cell: (info) => (
        <div className=" font-medium text-[#000000] pl-2">{info.getValue()}</div>
      ),
    }),
    columnHelper.accessor("shape", {
      header: "Shape",
      cell: (info) => (
        <div className="text-[#45556C] font-medium">{info.getValue()}</div>
      ),
    }),
    columnHelper.accessor("carat", {
      header: "Carat",
      cell: (info) => (
        <div className="font-semibold text-[#000000]">{info.getValue()} ct</div>
      ),
    }),
    columnHelper.display({
      id: "colorClarity",
      header: "Color/Clarity",
      cell: (info) => {
        const row = info.row.original;
        return (
          <div className="flex items-center justify-center gap-2">
            <span className="inline-flex items-center justify-center text-md px-3 py-0.5 rounded-sm bg-[#F1F5F9] text-[#45556C] font-semibold">
              {row.color}
            </span>
            <span className="inline-flex items-center justify-center text-md px-3 py-0.5 rounded-sm bg-[#F1F5F9] text-[#45556C] font-semibold">
              {row.clarity}
            </span>
          </div>
        );
      },
    }),
    columnHelper.accessor("pricePerCt", {
      header: "Price / Ct",
      cell: (info) => (
        <div className="font-semibold text-[#000000]">
          ₹{info.getValue().toLocaleString()}
        </div>
      ),
    }),
    columnHelper.accessor("status", {
      header: "Status",
      cell: (info) => (
        <div onClick={(e) => e.stopPropagation()}>
          <InquiryStatusDropdown
            disabled={bare}
            status={info.getValue()}
            onChange={(newStatus) => handleStatusChange(info.row.original.id, newStatus)}
          />
        </div>
      ),
    }),
    ...(!bare
      ? [
        columnHelper.display({
          id: "action",
          header: "Action",
          enableSorting: false,
          cell: (info) => (
            <StockActionDropdown
              id={info.row.original.id}
              onAction={onAction}
            />
          ),
        }),
      ]
      : []),


  ], [onAction, bare, handleStatusChange]);

  const tableObj = useReactTable({
    data: items,
    columns,
    state: { sorting, pagination: { pageIndex, pageSize } },
    onSortingChange: setSorting,
    onPaginationChange: (updater) => {
      const newState = typeof updater === "function"
        ? updater({ pageIndex, pageSize })
        : updater;
      if (newState.pageIndex !== pageIndex && onPageChange) {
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

  const table = (
    <table className="w-full border-collapse">
      {/* Sticky header — works when parent is the scroll container */}
      <thead className="sticky top-0 z-10 bg-[#F8F9FC] shadow-sm ">
        {tableObj.getHeaderGroups().map((headerGroup) => (
          <tr key={headerGroup.id} className="bg-[#F8F9FC] border-b border-slate-100 ">
            {headerGroup.headers.map((header) => (
              <th
                key={header.id}
                onClick={header.column.getToggleSortingHandler()}
                className={`group py-3.5 px-2 font-medium text-[#90A1B9] whitespace-nowrap text-sm ${header.column.getCanSort() ? "cursor-pointer select-none hover:text-slate-700 transition-colors title" : ""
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

      <tbody className="bg-white ">
        {tableObj.getRowModel().rows.length === 0 ? (
          <tr>
            <td colSpan={columns.length} className="py-12 text-center text-[13px] text-slate-400">
              No stock items found.
            </td>
          </tr>
        ) : (
          tableObj.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60 transition-colors text-center font-poppins"
            >
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="py-4 px-4 text-md   whitespace-nowrap">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))
        )}
      </tbody>
    </table>
  );

  // bare mode: no wrapper — parent controls scroll
  if (bare) return table;

  // Normal mode: own scroll wrapper for standalone page use
  return (
    <div className="flex flex-col rounded-lg border border-slate-100 overflow-hidden scroll "
     style={{ maxHeight: "calc(100vh - 50px)" }}
    >
      <div className="overflow-x-auto ">
        {table}
      </div>

      {/* Pagination Controls */}
      {!bare && (
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-[#F8F9FC]">
          <div className="text-[13px] text-slate-500 font-medium flex items-center gap-4">
            <div>
              Page <span className="font-semibold text-slate-700">{pageIndex + 1}</span> of{" "}
              <span className="font-semibold text-slate-700">{pageCount > 0 ? pageCount : 1}</span>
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
                onClick={() => onPageChange && onPageChange(pageIndex - 1)}
                disabled={pageIndex === 0}
                className="px-3 py-1.5 rounded-md border border-slate-200 bg-white text-[13px] font-semibold text-[#45556C] hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Previous
              </button>
              <button
                onClick={() => onPageChange && onPageChange(pageIndex + 1)}
                disabled={pageIndex >= (pageCount > 0 ? pageCount : 1) - 1}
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