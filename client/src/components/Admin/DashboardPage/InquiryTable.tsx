import React from "react";
import { useNavigate } from "react-router-dom";
// import StatusBadge from "./StatusBadge";

interface Props {
  inquiries: any[];
  onRowClick?: (item: any) => void;
}

const columns = ["Inquiry ID", "Client", "Stone Details", "Price", "Date"];

const InquiryTable: React.FC<Props> = ({ inquiries, onRowClick }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white p-6 border border-[#EBE7DF] rounded-lg font-poppins">
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="text-xl font-semibold text-black font-poppins">Recent Stone Inquiry</h2>
          <p className="text-xs text-[#A6A7A9] mt-0.5 font-poppins">Latest transactions across all channels</p>
        </div>
        <button 
          onClick={() => navigate("/admin/inquiries")}
          className="flex items-center gap-1.5 border border-gray-200 rounded-md px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-50 transition-colors cursor-pointer"
        >
          View All
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col}
                  className="text-sm font-normal text-[#90A1B9]  py-2 px-3 border-b border-gray-100"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {inquiries.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-10 text-center text-gray-400 text-sm">
                  No recent inquiries found.
                </td>
              </tr>
            ) : (
              inquiries.map((row, i) => {
                const inquiryId = row.inquiryId || (row._id || row.id || "").slice(-6).toUpperCase();
                const clientName = row.customerName || (row.clientId?.profileId?.fullName) || "N/A";
                const stoneDetails = row.items?.length > 0 
                  ? `${row.items.length} Stone${row.items.length > 1 ? 's' : ''}` 
                  : "No stones";
                const price = row.totalAmount || 0;
                const date = row.createdAt || row.orderDate;

                return (
                  <tr 
                    key={row._id || row.id || i} 
                    onClick={() => onRowClick?.(row)}
                    className={`border-b border-gray-100 hover:bg-gray-50/50 transition-colors text-center ${onRowClick ? 'cursor-pointer' : ''}`}
                  >
                    <td className="py-3.5 px-3 text-sm font-medium text-black">{inquiryId}</td>
                    <td className="py-3.5 px-3 text-sm text-[#45556C]">{clientName}</td>
                    <td className="py-3.5 px-3 text-sm text-[#45556C]">{stoneDetails}</td>
                    <td className="py-3.5 px-3 text-sm font-medium text-black">₹{price.toLocaleString()}</td>
                    <td className="py-3.5 px-3 text-sm text-gray-500">
                      <div className="flex flex-col">
                        <span>{date ? new Date(date).toLocaleDateString() : "-"}</span>
                        <span className="text-[10px] text-[#A6A7A9]">{date ? new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""}</span>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InquiryTable;
