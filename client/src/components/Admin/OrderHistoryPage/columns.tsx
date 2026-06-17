import { type ColumnDef } from "@tanstack/react-table";
import { useDispatch } from "react-redux";
import { updateInvoiceRequest, uploadInvoiceRequest } from "../../../redux/order/orderSlice";
import { Edit, Eye } from "lucide-react";


export const columns: ColumnDef<any>[] = [
  {
    accessorKey: "orderId",
    header: "Order ID",
    cell: ({ getValue }) => {
      const id = getValue<string>() || "N/A";
      return (
        <div className="font-medium text-[#000000] text-center">
          {id}
        </div>
      );
    },
  },
  {
    accessorKey: "client.profileId.fullName",
    header: "Customer",
    cell: ({ row }) => {
      const name = row.original?.client?.profileId?.fullName || "N/A";
      return (
        <div className="text-[#45556C] font-medium text-center">{name}</div>
      );
    },
  },
  {
    accessorKey: "items",
    header: "Diamonds",
    cell: ({ getValue }) => {
      const items = getValue<any[]>() || [];
      return (
        <div className="font-semibold text-[#000000] text-center">
          {items.length}
        </div>
      );
    },
  },
  {
    accessorKey: "totalAmount",
    header: "Total Amount",
    cell: ({ getValue }) => (
      <div className="font-semibold text-[#000000] text-center">
        ₹{(getValue<number>() || 0).toLocaleString()}
      </div>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Date",
    cell: ({ getValue }) => {
      const date = getValue<string>();
      return (
        <div className="text-[#000000] text-center font-medium">
          {date ? new Date(date).toLocaleDateString() : "-"}
        </div>
      );
    },
  },
  {
    id: "invoice",
    header: "Invoice",
    enableSorting: false,
    cell: ({ row }) => {
      const dispatch = useDispatch();
      const orderId = row.original._id;
      const invoiceUrl = row.original.invoiceFile;
      const isCancelled = row.original.status === "Cancelled";

      const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && orderId) {
          dispatch(uploadInvoiceRequest({ orderId, file }));
        }
      };

      if (invoiceUrl) {
        return (
          <div className="flex items-center justify-center gap-3">
            <a
              href={invoiceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#b8924a] hover:text-[#a07840]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* View */}
              <Eye size={22} />
            </a>
            <label
              className={`inline-flex items-center gap-1 text-[10px] font-medium transition-colors ${
                isCancelled 
                  ? "text-slate-400 cursor-not-allowed opacity-50" 
                  : "text-slate-400 hover:text-slate-600 cursor-pointer"
              }`}
              onClick={(e) => isCancelled ? e.preventDefault() : e.stopPropagation()}
            >
              {!isCancelled && (
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file && orderId) {
                      dispatch(updateInvoiceRequest({ orderId, file }));
                    }
                  }}
                  accept=".pdf,.jpg,.jpeg,.png"
                />
              )}
              {/* Update */}
              <Edit size={18} />
            </label>
          </div>
        );
      }

      return (
        <div className="flex items-center justify-center">
          <label
            className={`inline-flex items-center gap-1.5 text-xs font-medium border p-2 rounded-lg transition-colors ${
              isCancelled
                ? "bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed opacity-70"
                : "bg-white border-[#E2E8F0] text-[#45556C] hover:bg-[#f9f9f9] cursor-pointer"
            }`}
            onClick={(e) => isCancelled ? e.preventDefault() : e.stopPropagation()}
          >
            {!isCancelled && (
              <input
                type="file"
                className="hidden"
                onChange={handleUpload}
                accept=".pdf,.jpg,.jpeg,.png"
              />
            )}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#45556C"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
              <path d="M14 2v5a1 1 0 0 0 1 1h5" />
              <path d="M12 12v6" />
              <path d="m15 15-3-3-3 3" />
            </svg>
            Upload
          </label>
        </div>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ getValue }) => {
      const status = getValue<string>() || "N/A";
      const getStatusStyles = (status: string) => {
        switch (status) {
          case "Confirmed":
            return "text-emerald-700 bg-emerald-50 border-emerald-100";
          case "Cancelled":
            return "text-rose-700 bg-rose-50 border-rose-100";
          default:
            return "text-slate-600 bg-slate-50 border-slate-200";
        }
      };

      const getStatusDot = (status: string) => {
        switch (status) {
          case "Confirmed":
            return "bg-emerald-500";
          case "Cancelled":
            return "bg-rose-500";
          default:
            return "bg-slate-400";
        }
      };

      return (
        <div className="flex justify-center">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold ${getStatusStyles(status)}`}>
            <div className={`w-1.5 h-1.5 rounded-full ${getStatusDot(status)}`} />
            {status}
          </span>
        </div>
      );
    },
  },
];

