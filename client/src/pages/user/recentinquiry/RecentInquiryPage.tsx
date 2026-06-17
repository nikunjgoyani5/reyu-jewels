import React, { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../hooks/reduxHooks";
import { fetchRecentInquiriesRequest, fetchInquiryDetailsRequest } from "../../../redux/recentinquiry/recentinquirySlice";
import { Package, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";
import RequestDetails from "./RecentInquiryDetails";

export default function RequestsPage() {
  const dispatch = useAppDispatch();
  const { recentInquiries, loading, error, pagination } = useAppSelector((state) => state.recentInquiry);
  const [selectedInquiryId, setSelectedInquiryId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(fetchRecentInquiriesRequest({ page, limit: 10 }));
  }, [dispatch, page]);

  const handleOpenDetails = (id: string) => {
    dispatch(fetchInquiryDetailsRequest(id));
    setSelectedInquiryId(id);
  };

  const handleRefresh = () => {
    dispatch(fetchRecentInquiriesRequest({ page, limit: 10 }));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-100 p-6 bg-white rounded-2xl shadow-sm border border-red-100 mx-6 my-10 font-poppins">
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
          <Package className="text-red-500 w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">Something went wrong</h3>
        <p className="text-slate-500 text-center max-w-md mb-6">{error}</p>
        <button
          onClick={handleRefresh}
          className="px-6 py-2 bg-[#70563F] text-white rounded-lg font-semibold hover:bg-[#5c4d3c] transition-colors flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw size={18} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-[#F8F9FB] min-h-screen font-poppins">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-6">
          <div className="animate-in fade-in slide-in-from-left-4 duration-500">
            <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-3">
              <div className="p-2 bg-[#70563F]/10 rounded-xl">
                <Package className="text-[#70563F] w-7 h-7" />
              </div>
              Inquiry History
            </h1>
            <p className="text-slate-500 text-sm mt-2 font-medium">Manage and track your premium diamond inquiries</p>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-700 flex flex-col overflow-hidden" style={{ maxHeight: "calc(100vh - 200px)" }}>
          <div className="overflow-auto flex-1 custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-100 shadow-sm">
                <tr>
                  <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Inquiry ID</th>
                  <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Qty</th>
                  <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Total Estimate</th>
                  <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading && (
                  <tr>
                    <td colSpan={4} className="px-8 py-20 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-10 h-10 border-4 border-[#70563F]/10 border-l-[#70563F] rounded-full animate-spin"></div>
                        <span className="text-slate-400 text-sm font-medium animate-pulse">Fetching inquiries...</span>
                      </div>
                    </td>
                  </tr>
                )}
                {!loading && (!recentInquiries || recentInquiries.length === 0) && (
                  <tr>
                    <td colSpan={4} className="px-8 py-24 text-center">
                      <div className="flex flex-col items-center">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                          <Package className="text-slate-200 w-10 h-10" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">No inquiries found</h3>
                        <p className="text-slate-400 text-sm mt-1">Your inquiry list is currently empty.</p>
                      </div>
                    </td>
                  </tr>
                )}
                {!loading && recentInquiries?.map((inquiry) => (
                  <tr
                    key={inquiry._id}
                    className="group hover:bg-[#70563F]/5 transition-all duration-300 cursor-pointer"
                    onClick={() => handleOpenDetails(inquiry._id)}
                  >
                    <td className="px-8 py-6">
                      <span className="text-sm font-bold text-[#70563F] group-hover:underline underline-offset-4 decoration-2">{inquiry.inquiryId || inquiry.orderId}</span>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <span className="text-sm font-black text-slate-900">{inquiry.items?.reduce((acc, item) => acc + (item.quantity || 0), 0) || inquiry.totalDiamonds || 0}</span>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <span className="text-sm font-black text-slate-900">₹{inquiry.totalAmount?.toLocaleString() || "0"}</span>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <span className="text-sm text-gray-600 font-medium">{formatDate(inquiry.orderDate || inquiry.createdAt)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {((pagination?.total ?? 0) > 0 || (recentInquiries && recentInquiries.length > 0)) && (
            <div className="px-8 py-5 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-slate-400 font-medium">
                Showing{" "}
                <span className="font-bold text-slate-800">{(page - 1) * 10 + 1}</span>
                {" – "}
                <span className="font-bold text-slate-800">{Math.min(page * 10, pagination?.total || recentInquiries.length)}</span>
                {" of "}
                <span className="font-bold text-slate-800">{pagination?.total || recentInquiries.length}</span> inquiries
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={!pagination?.hasPrev}
                  className="w-10 h-10 flex items-center justify-center bg-white border border-slate-200 rounded-xl text-slate-500 hover:border-[#70563F] hover:text-[#70563F] disabled:opacity-30 disabled:pointer-events-none transition-all shadow-sm cursor-pointer"
                >
                  <ChevronLeft size={18} />
                </button>

                <div className="flex gap-1">
                  {Array.from({ length: Math.min(pagination?.pages || 1, 5) }, (_, i) => {
                    const pageNum = i + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPage(pageNum)}
                        className={`w-10 h-10 rounded-xl text-sm font-bold transition-all cursor-pointer ${pageNum === page
                          ? "bg-[#70563F] text-white shadow-md shadow-[#70563F]/25"
                          : "bg-white border border-slate-200 text-slate-600 hover:border-[#70563F] hover:text-[#70563F]"
                          }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  {pagination && pagination.pages > 5 && <span className="flex items-end px-1 text-slate-400">...</span>}
                </div>

                <button
                  onClick={() => setPage((p) => Math.min(pagination?.pages || 1, p + 1))}
                  disabled={!pagination?.hasNext}
                  className="w-10 h-10 flex items-center justify-center bg-white border border-slate-200 rounded-xl text-slate-500 hover:border-[#70563F] hover:text-[#70563F] disabled:opacity-30 disabled:pointer-events-none transition-all shadow-sm cursor-pointer"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Details Side Drawer */}
      {selectedInquiryId && (
        <RequestDetails
          inquiryId={selectedInquiryId}
          onClose={() => setSelectedInquiryId(null)}
        />
      )}
    </div>
  );
}