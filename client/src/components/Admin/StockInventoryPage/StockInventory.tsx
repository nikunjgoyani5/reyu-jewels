import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { importExcelRequest, fetchDiamondsRequest, deleteDiamondRequest } from "../../../redux/diamond/diamondSlice";
import { type RootState } from "../../../redux/store";
import StockInventoryHeader from "./StockInventoryHeader";
import StockTable from "./StockTable";
import ImportExcelModal from "./ImportExcelModal";
import { type StockItem, type StockStatus } from "./stockInventory.types";
import { useNavigate } from "react-router-dom";
import { Filter, Search } from "lucide-react";
import StockFilterPanel from "./StockFilterPanel";
import StockStatusDropdown from "./StockStatusDropdown";

import ConfirmationDialog from "./ConfirmationDialog";

export default function StockInventory() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { diamonds, pagination, isConfirming, success, loading } = useSelector((state: RootState) => state.diamond);

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState<StockStatus | "All">("All");
  const [advancedFilters, setAdvancedFilters] = useState({
    minAmount: "",
    maxAmount: "",
    minCarat: "",
    maxCarat: "",
    colorType: "",
    whiteColor: "",
    fancyPrimaryColor: "",
    clarity: "",
  });

  // Delete confirmation state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch diamonds whenever page, search, status or advanced filters change
  useEffect(() => {
    dispatch(fetchDiamondsRequest({ 
      page: 1, 
      limit: pageSize,
      filters: {
        ...advancedFilters,
        status: statusFilter === "All" ? "" : statusFilter,
        search: debouncedSearch
      }
    }));
  }, [dispatch, debouncedSearch, statusFilter, advancedFilters, pageSize]);

  const handlePageChange = (newPageIndex: number) => {
    dispatch(fetchDiamondsRequest({ 
      page: newPageIndex + 1, 
      limit: pageSize,
      filters: {
        ...advancedFilters,
        status: statusFilter === "All" ? "" : statusFilter,
        search: debouncedSearch
      }
    }));
  };

  const handleApplyAdvancedFilters = (filters: any) => {
    setAdvancedFilters(filters);
    setIsFilterOpen(false);
  };

  const handleClearAdvancedFilters = () => {
    setAdvancedFilters({
      minAmount: "",
      maxAmount: "",
      minCarat: "",
      maxCarat: "",
      colorType: "",
      whiteColor: "",
      fancyPrimaryColor: "",
      clarity: "",
    });
    setIsFilterOpen(false);
  };

  const prevConfirming = useRef(isConfirming);
  useEffect(() => {
    if (prevConfirming.current && !isConfirming && success) {
      setIsImportModalOpen(false);
    }
    prevConfirming.current = isConfirming;
  }, [isConfirming, success]);

  // Map Backend DB records into StockItems for the StockTable
  const mappedDiamonds: StockItem[] = (diamonds || []).map((row: any) => {
    const mData = row.data || (row.data && row.data.mappedData && row.data.mappedData.data) || row;
    return {
      id: row._id || `temp-${crypto.randomUUID()}`,
      stoneId: mData.stoneId || "-",
      shape: mData.shape || "-",
      carat: mData.carat ? String(mData.carat) : "-",
      color: mData.whiteColor || mData.fancyPrimaryColor || "-",
      clarity: mData.clarity || "-",
      pricePerCt: mData.pricePerCt || 0,
      status: (mData.status || mData.availabilityStatus) as StockStatus || "Available",
    };
  });

  const handleImportExcel = () => {
    setIsImportModalOpen(true);
  };

  const handleAction = (id: string, actionType: string) => {
    if (actionType.toLowerCase() === "delete") {
        setItemToDelete(id);
        setDeleteDialogOpen(true);
    } else if (actionType.toLowerCase() === "edit") {
      navigate(`/admin/stock/edit/${id}`);
    } else if (actionType.toLowerCase() === "view") {
      navigate(`/diamonds/${id}`);
    }
  };

  const confirmDelete = () => {
      if (itemToDelete) {
          dispatch(deleteDiamondRequest(itemToDelete));
          setDeleteDialogOpen(false);
          setItemToDelete(null);
      }
  };

  const handleImport = (file: File, _imported: StockItem[], growthType: string) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("growthType", growthType);
    dispatch(importExcelRequest(formData));
  };

  return (
    <>
      <div
        className="min-h-screen bg-[#f4f5f7] p-8"
        style={{ fontFamily: "'Poppins', sans-serif" }}
      >
        <div className="mx-auto">
          <StockInventoryHeader
            onImportExcel={handleImportExcel}
          />

          {/* Search & Filter Row */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {/* Search Bar */}
              <div className="relative group">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#b8924a] transition-colors" />
                <input
                  type="text"
                  placeholder="Search Stone ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-[13px] text-slate-800 outline-none focus:border-[#b8924a] focus:ring-4 focus:ring-[#b8924a]/5 transition-all w-[240px]"
                />
              </div>

              {/* Status Filter Dropdown */}
              <StockStatusDropdown 
                status={statusFilter}
                onChange={setStatusFilter}
                allowAll={true}
              />

              {/* Advanced Filter Button */}
              <button 
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className={`flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-[13px] text-slate-700 hover:border-[#b8924a] hover:bg-slate-50 transition-all active:scale-95 ${isFilterOpen ? 'border-[#b8924a] ring-4 ring-[#b8924a]/5 bg-[#FDFAF5]' : ''}`}
              >
                <Filter className={`w-4 h-4 ${isFilterOpen ? 'text-[#b8924a]' : 'text-slate-400'}`} />
                <span className="font-semibold">Advanced Filters</span>
              </button>
            </div>

            {/* Optional: Results Count or other meta */}
            <div className="text-[12px] text-slate-500 font-medium">
              Showing <span className="text-slate-900">{mappedDiamonds.length}</span> of <span className="text-slate-900">{pagination?.total || 0}</span> items
            </div>
          </div>

          {/* Advanced Filter Panel */}
          {isFilterOpen && (
            <div className="mb-6 animate-in slide-in-from-top-2 duration-300">
              <StockFilterPanel 
                onApply={handleApplyAdvancedFilters}
                onClear={handleClearAdvancedFilters}
                onClose={() => setIsFilterOpen(false)}
                initialFilters={advancedFilters}
              />
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] overflow-hidden relative">
            {loading && (
              <div className="absolute inset-0 bg-white/50 flex flex-col items-center justify-center z-50 backdrop-blur-[1px]">
                <span className="w-9 h-9 rounded-full border-4 border-slate-100 border-t-[#b8924a] animate-spin" />
              </div>
            )}
            <StockTable
              data={mappedDiamonds}
              onAction={handleAction}
              pageCount={pagination?.pages || 0}
              pageIndex={(pagination?.page || 1) - 1}
              onPageChange={handlePageChange}
              pageSize={pageSize}
              onPageSizeChange={setPageSize}
              totalRecords={pagination?.total || 0}
            />
          </div>
        </div>
      </div>

      <ImportExcelModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleImport}
      />

      <ConfirmationDialog 
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Diamond Listing"
        message="Are you sure you want to delete this diamond listing? This action will remove the item from your inventory permanently."
        confirmText="Delete"
        confirmColor="error"
      />
    </>
  );
}