import { useState,  useEffect, useMemo } from "react";
import { type InquiryItem, type InquiryStatus } from "./recentInquiry.types";
import InquiryTable from "./InquiryTable";
import OrderDetailPanel from "./Orderdetailpanel";
import { mapInquiryToOrderDetail, type OrderDetail } from "./Orderdetail.types";

import { useDispatch, useSelector } from "react-redux";
import { fetchInquiriesRequest, fetchInquiryDetailsRequest, clearSelectedInquiry } from "../../../redux/inquiry/inquirySlice";
import { type RootState } from "../../../redux/store";
import { Filter } from "lucide-react";
import FilterPanel from "../common/FilterPanel";

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function RecentInquiry() {
  const dispatch = useDispatch();
  const { inquiries, totalPages, currentPage, loading, totalInquiries, selectedInquiry } = useSelector((state: RootState) => state.inquiry);
  const { success: orderSuccess } = useSelector((state: RootState) => state.order);

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState({
    minAmount: "",
    maxAmount: "",
    startDate: "",
    endDate: "",
    minDiamonds: "",
    maxDiamonds: "",
  });


  // Debounce search query to prevent excessive API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Reset page when search or advanced filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, advancedFilters]);

  // Fetch inquiries whenever page, search or advanced filters change
  useEffect(() => {
    dispatch(fetchInquiriesRequest({ 
      page, 
      limit: pageSize, 
      filters: {
        ...advancedFilters,
        search: debouncedSearch
      } 
    }));
  }, [dispatch, page, debouncedSearch, advancedFilters, orderSuccess, pageSize]);

  const handlePageChange = (newPageIndex: number) => {
    setPage(newPageIndex + 1); // tanstack is 0-indexed, our API is 1-indexed
  };


  // Controls which order's detail panel is open (null = closed)
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const selectedOrder = useMemo(() => {
    if (!selectedOrderId) return null;

    // Use selectedInquiry if it matches the current selectedOrderId
    if (selectedInquiry && (selectedInquiry.id === selectedOrderId || selectedInquiry._id === selectedOrderId || selectedInquiry.inquiryId === selectedOrderId)) {
      return mapInquiryToOrderDetail(selectedInquiry);
    }

    const inquiry = inquiries.find((i: any) => (i.id === selectedOrderId || i._id === selectedOrderId));
    if (!inquiry) return null;
    return mapInquiryToOrderDetail(inquiry);
  }, [selectedOrderId, inquiries, selectedInquiry]);

  const handleRowClick = (item: InquiryItem) => {
    const id = item.id || item._id;
    setSelectedOrderId(id);
    dispatch(fetchInquiryDetailsRequest(id));
  };

  const handleClosePanel = () => {
    setSelectedOrderId(null);
    dispatch(clearSelectedInquiry());
  };

  const handleStatusChange = (id: string, newStatus: InquiryStatus) => {
    // We would dispatch an API update action here.
    console.log("update status", id, newStatus);
  };

  const handleUploadInvoice = (id: string) => {
    console.log("Upload invoice for:", id);
  };

  const handleApplyAdvancedFilters = (filters: any) => {
    setAdvancedFilters(filters);
    setPage(1); // Reset to first page
    setIsFilterOpen(false);
  };

  const handleClearAdvancedFilters = () => {
    setAdvancedFilters({
      minAmount: "",
      maxAmount: "",
      startDate: "",
      endDate: "",
      minDiamonds: "",
      maxDiamonds: "",
    });
    setPage(1);
    setIsFilterOpen(false);
  };

  return (
    <div
      className="min-h-screen bg-[#f4f5f7] p-8"
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >
      <div className="mx-auto">

        {/* ── Page Header ── */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-5 gap-4">
          <div>
            <h1 className="text-[18px] font-bold text-slate-800">Recent Inquiry</h1>
            <p className="text-[13px] text-[#A6A7A9] mt-0.5">
              Manage and track your premium diamond collection.
            </p>
          </div>

          {/* ── Filters ── */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:border-[#b8924a] focus:ring-1 focus:ring-[#b8924a] transition-all w-[180px] sm:w-[240px]"
              />
            </div>

            <button 
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 hover:border-[#b8924a] transition-all cursor-pointer ${isFilterOpen ? 'border-[#b8924a] ring-1 ring-[#b8924a]' : ''}`}
            >
              <Filter className={`w-4 h-4 ${isFilterOpen ? 'text-[#b8924a]' : 'text-slate-500'}`} />
              <span className="font-medium">Filter</span>
            </button>
          </div>
        </div>

        {/* ── Horizontal Filter Row ── */}
        {isFilterOpen && (
          <div className="mb-6 animate-in slide-in-from-top-2 duration-300">
            <FilterPanel 
              onApply={handleApplyAdvancedFilters}
              onClear={handleClearAdvancedFilters}
              onClose={() => setIsFilterOpen(false)}
              initialFilters={advancedFilters}
            />
          </div>
        )}

        {/* ── Table Card ── */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden relative">
          {loading && (
            <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] flex items-center justify-center z-[5] rounded-xl">
              <div className="w-10 h-10 border-4 border-[#B88F5F] border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
          <InquiryTable
            data={inquiries}
            pageCount={totalPages}
            pageIndex={currentPage - 1}  // tanstack is 0-indexed
            onPageChange={handlePageChange}
            onRowClick={handleRowClick}              // ✅ added
            onStatusChange={handleStatusChange}
            onUploadInvoice={handleUploadInvoice}
            pageSize={pageSize}
            onPageSizeChange={setPageSize}
            totalRecords={totalInquiries}
          />
        </div>

      </div>

      {/*
        ✅ Panel lives OUTSIDE the layout div so it overlays the full screen.
           Pass null to keep it closed, pass an OrderDetail to open it.
      */}
      <OrderDetailPanel
        order={selectedOrder}
        onClose={handleClosePanel}
      />
    </div >
  );
}