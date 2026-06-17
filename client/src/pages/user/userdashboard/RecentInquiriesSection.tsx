import React from "react";
import { useNavigate } from "react-router-dom";
import { MessageSquare, ChevronRight } from "lucide-react";
import { type Inquiry } from "./dashboard.types";

interface RecentInquiriesSectionProps {
  inquiries: Inquiry[];
  onRowClick?: (id: string) => void;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(amount);

const StatusCounts = ({ inq }: { inq: Inquiry }) => {
  const hasOrdered = (inq.orderedCount || 0) > 0;
  const hasPending = (inq.pendingCount || 0) > 0;
  const hasRejected = (inq.rejectedCount || 0) > 0;

  if (!hasOrdered && !hasPending && !hasRejected) return <span className="text-slate-300">-</span>;

  return (
    <div className="flex items-center justify-center gap-2">
      {hasOrdered && (
        <div 
          className="flex items-center gap-1 px-2 py-0.5 bg-emerald-50 border border-emerald-100 rounded-full"
          title={`${inq.orderedCount} Ordered`}
        >
          {/* <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> */}
          <span className="text-[13px] font-bold text-emerald-700">{inq.orderedCount}</span>
        </div>
      )}
      {hasPending && (
        <div 
          className="flex items-center gap-1 px-2 py-0.5 bg-amber-50 border border-amber-100 rounded-full"
          title={`${inq.pendingCount} Pending`}
        >
          {/* <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> */}
          <span className="text-[13px] font-bold text-amber-700">{inq.pendingCount}</span>
        </div>
      )}
      {hasRejected && (
        <div 
          className="flex items-center gap-1 px-2 py-0.5 bg-rose-50 border border-rose-100 rounded-full"
          title={`${inq.rejectedCount} Rejected`}
        >
          {/* <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> */}
          <span className="text-[13px] font-bold text-rose-700">{inq.rejectedCount}</span>
        </div>
      )}
    </div>
  );
};

const RecentInquiriesSection: React.FC<RecentInquiriesSectionProps> = ({ inquiries, onRowClick }) => {
  const navigate = useNavigate();

  return (
    <section className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden font-poppins">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-[#B88F5F]" />
          <h2 className="text-xl font-semibold text-black">Recent Inquiries</h2>
        </div>
        <button
          onClick={() => navigate("/user/inquiry")}
          className="flex cursor-pointer items-center gap-1.5 border border-gray-200 rounded-md px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-50 transition-colors"
        >
          View All <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Table — Desktop */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 z-10 bg-[#F8F9FC] shadow-sm">
            <tr>
              <th className="py-3.5 px-4 text-sm font-medium text-[#90A1B9] whitespace-nowrap text-center border-b border-slate-100">Inquiry ID</th>
              <th className="py-3.5 px-4 text-sm font-medium text-[#90A1B9] whitespace-nowrap text-center border-b border-slate-100">Stones</th>
              <th className="py-3.5 px-4 text-sm font-medium text-[#90A1B9] whitespace-nowrap text-center border-b border-slate-100">Total Amount</th>
              <th className="py-3.5 px-4 text-sm font-medium text-[#90A1B9] whitespace-nowrap text-center border-b border-slate-100">Date</th>
              <th className="py-3.5 px-4 text-sm font-medium text-[#90A1B9] whitespace-nowrap text-center border-b border-slate-100">Status</th>
            </tr>
          </thead>
          <tbody className="bg-white">
            {inquiries.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-12 text-center text-[13px] text-slate-400">
                  No inquiries found.
                </td>
              </tr>
            ) : inquiries.map((inq) => (
              <tr
                key={inq.id}
                className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors text-center font-poppins cursor-pointer"
                onClick={() => {
                  if (onRowClick) {
                    onRowClick(inq.id);
                  } else {
                    navigate(`/user/requests`);
                  }
                }}
              >
                <td className="py-4 px-4 text-md whitespace-nowrap font-medium text-[#000000]">{inq.inquiryId}</td>
                <td className="py-4 px-4 text-md whitespace-nowrap font-medium text-[#000000]">{inq.stones}</td>
                <td className="py-4 px-4 text-md whitespace-nowrap font-medium text-[#000000]">{formatCurrency(inq.totalAmount)}</td>
                <td className="py-4 px-4 text-md whitespace-nowrap text-[#000000]">
                  {new Date(inq.date).toLocaleDateString("en-GB", { day: 'numeric', month: 'short', year: 'numeric' })}
                </td>
                <td className="py-4 px-4 whitespace-nowrap">
                  <StatusCounts inq={inq} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <ul className="sm:hidden divide-y divide-gray-50">
        {inquiries.map((inq) => (
          <li 
            key={inq.id} 
            className="px-4 py-4 flex flex-col gap-2 cursor-pointer hover:bg-slate-50 transition-colors"
            onClick={() => {
              if (onRowClick) {
                onRowClick(inq.id);
              } else {
                navigate(`/user/requests`);
              }
            }}
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-800 text-sm">{inq.inquiryId}</span>
              <span className="text-xs text-gray-500">
                {new Date(inq.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center gap-2">
                <span>{inq.stones} stones</span>
                <span className="w-1 h-1 rounded-full bg-gray-300" />
                <StatusCounts inq={inq} />
              </div>
              <span className="font-bold text-gray-800">{formatCurrency(inq.totalAmount)}</span>
            </div>
          </li>
        ))}
      </ul>
      {/* Legend */}
      <div className="px-6 py-3 bg-slate-50/50 border-t border-slate-100 flex items-center gap-6">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.3)]" />
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ordered</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.3)]" />
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pending</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.3)]" />
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Rejected</span>
        </div>
      </div>
    </section>
  );
};

export default RecentInquiriesSection;
