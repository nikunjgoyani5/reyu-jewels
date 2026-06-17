import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { useSearchParams, useNavigate } from "react-router-dom";
import { fetchDiamondsRequest, syncFilters } from "../../../redux/diamondsfilter/diamondfilterSlice";
import type { RootState } from "../../../redux/store";
import DiamondFilterPage from "../diamondsfilter/DiamondFilterPage";
import DiamondTable from "./sections/DiamondTable";
import DiamondGrid from "./sections/DiamondGrid";
import SaveSearchModal from "./sections/SaveSearchModal";
import { createSavedSearchRequest, updateSavedSearchRequest } from "../../../redux/savedsearch/savedsearchSlice";
import { fetchWishlistRequest } from "../../../redux/wishlist/wishlistSlice";
import { ArrowLeft, SlidersHorizontal, Search, BookmarkPlus } from "lucide-react";
import ChangeViewIcon from "../../../assets/images/changeview.png";
import ChangeViewGridIcon from "../../../assets/images/changeviewgrid.png";
import reyu from "../../../assets/diamonds/reyu.webp";

export default function DiamondsListingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(() => {
    const keys = Array.from(searchParams.keys());
    return keys.some(k => k !== "type" && k !== "page" && k !== "limit");
  });
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { diamondsList, loading, activeFilters = {} } = useSelector((state: RootState) => state.diamondFilter);
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const lastUrlSearch = useRef(searchParams.get("search") || "");
  const [initialFilters, setInitialFilters] = useState<Record<string, any> | null>(null);
  const [hasFiltersChanged, setHasFiltersChanged] = useState(false);

  const savedSearchId = searchParams.get("savedSearchId");
  const savedSearchName = searchParams.get("savedSearchName");

  const getFiltersFromParams = () => {
    const filters: Record<string, any> = {};
    const arrayFields = [
      "shape", "clarity", "color", "whiteColor", "fancyColor", "fancyPrimaryColor", "fancySecondaryColor", "fancyIntensity", "overtone",
      "cut", "polish", "symmetry", "fluorIntensity", "fluorescenceColor", "growthType", "lab",
      "girdleCondition", "culet", "shade", "blackInclusion", "showOnly",
      "colorType", "colorOption", "certificate", "caratRange"
    ];

    const keys = Array.from(new Set(searchParams.keys()));

    keys.forEach((key) => {
      let allValues = searchParams.getAll(key);

      // Cleanup Step: Filter out artifacts
      if (arrayFields.includes(key) && allValues.length > 1) {
        allValues = allValues.filter(val => {
          if (val.length > 1) return true;
          if (key === "shape") return false;
          return true;
        });
      }

      if (arrayFields.includes(key) || allValues.length > 1) {
        filters[key] = allValues;
      } else {
        const val = allValues[0];
        if (val === "true") filters[key] = true;
        else if (val === "false") filters[key] = false;
        else if (val !== null && val !== undefined && val !== "") filters[key] = val;
      }
    });
    return filters;
  };

  // useEffect(() => {
  //   dispatch(fetchWishlistRequest());
  // }, []);

  useEffect(() => {
    const filters = getFiltersFromParams();
    dispatch(syncFilters(filters));
    dispatch(fetchDiamondsRequest(filters));
    dispatch(fetchWishlistRequest());

    // When a saved search is loaded, store its initial filters for comparison
    if (savedSearchId && !initialFilters) {
      setInitialFilters(filters);
    }
  }, [searchParams, dispatch, savedSearchId]);

  // Track if filters have changed from the initial saved search filters
  useEffect(() => {
    if (initialFilters && activeFilters) {
      // Simple stringify comparison for convenience
      const current = JSON.stringify(activeFilters);
      const initial = JSON.stringify(initialFilters);
      setHasFiltersChanged(current !== initial);
    }
  }, [activeFilters, initialFilters]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      const params = new URLSearchParams(searchParams);

      // Update search term
      if (searchTerm) {
        params.set("search", searchTerm);
      } else {
        params.delete("search");
      }

      // Update all other filters from Redux state
      Object.keys(activeFilters).forEach(key => {
        const val = activeFilters[key];
        // Skip stoneType=single as it's the default and hidden from URL
        if (key === "stoneType" && val === "single") {
          params.delete(key);
          return;
        }

        // Skip 'search' as it's handled separately via searchTerm state 
        // to avoid overwriting with stale activeFilters values
        if (key === "search") return;

        params.delete(key);
        if (Array.isArray(val)) {
          val.forEach(v => params.append(key, String(v)));
        } else if (val !== undefined && val !== null && val !== "") {
          params.set(key, String(val));
        }
      });

      // Synchronize back to URL ONLY if changed
      const newQuery = params.toString();
      const currentQuery = searchParams.toString();

      if (newQuery !== currentQuery) {
        setSearchParams(params, { replace: true });
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, activeFilters, setSearchParams, searchParams]);

  // Handle external synchronization (e.g. Back button, Reset All, or Saved Search)
  // Smart sync: only update if the URL's search param actually changed from our last record.
  useEffect(() => {
    const currentUrlSearch = searchParams.get("search") || "";
    if (currentUrlSearch !== lastUrlSearch.current) {
      setSearchTerm(currentUrlSearch);
      lastUrlSearch.current = currentUrlSearch;
    }
  }, [searchParams]);

  const handleSaveSearch = (searchName: string) => {
    const filters = getFiltersFromParams();
    dispatch(createSavedSearchRequest({
      name: searchName,
      filters: filters
    }));
    toast.success("Search saved successfully!");
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleUpdateSavedSearch = () => {
    if (!savedSearchId || !savedSearchName) return;

    setIsSaving(true);
    dispatch(updateSavedSearchRequest({
      id: savedSearchId,
      data: {
        name: savedSearchName,
        filters: activeFilters
      }
    }));

    // Update initial filters to current ones after saving
    setInitialFilters(activeFilters);
    setHasFiltersChanged(false);

    toast.success("Saved search updated successfully!");

    setTimeout(() => {
      setIsSaving(false);
    }, 1000);
  };

  const displayDiamonds = diamondsList || [];

  return (
    <div className="flex flex-col flex-1 h-full w-full bg-[#FDFDFD] text-sm overflow-hidden text-gray-800 font-sans min-w-0 min-h-0">

      {/* MAIN CONTENT AREA */}
      <div className="flex flex-1 overflow-hidden">
        {/* LEFT SIDEBAR (Toggleable) */}
        {showFilters && (
          <>
            {/* Backdrop for mobile */}
            <div
              className="md:hidden absolute inset-0 bg-black/40 z-20 cursor-pointer"
              onClick={() => setShowFilters(false)}
            />
            {/* Sidebar Container */}
            <div
              className="absolute md:relative w-[85%] sm:w-80 md:w-72 lg:w-80 xl:w-96 min-[2000px]:w-[450px] min-[3000px]:w-[550px] h-full shrink-0 border-r border-[#E5E5E5] shadow-lg md:shadow-sm z-30 overflow-y-auto bg-[#F7F7F7] [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] transition-transform duration-300"
            >
              <DiamondFilterPage type={searchParams.get("type") as "natural" | "lab" || "natural"} layout="sidebar" />
            </div>
          </>
        )}

        {/* RIGHT CONTENT */}
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#F9F9F9] min-w-0">

          {/* TOOLBAR ACTIONS */}
          <div className="min-h-15 border-b border-[#E5E5E5] px-4 py-2 flex flex-col sm:flex-row sm:flex-wrap xl:flex-nowrap items-start sm:items-center justify-between bg-white shrink-0 gap-4 w-full overflow-x-auto min-[2000px]:py-4 min-[2000px]:px-8">

            {/* GROUP 1 (Row 1 on Tablet/1024px): Back, Filters, Search */}
            <div className="flex items-center gap-3 sm:gap-4 w-full xl:w-auto justify-between md:justify-start shrink-0 overflow-x-auto sm:overflow-x-visible pb-1 sm:pb-0 flex-nowrap">
              <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                <button
                  onClick={() => navigate(-1)}
                  className="flex items-center gap-2 text-[#70563F] font-bold cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Go Back
                </button>

                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center gap-2 text-gray-700 bg-gray-50 border rounded hover:bg-gray-100 transition-colors shadow-sm shrink-0 whitespace-nowrap
                    h-9 text-[11px] px-3
                    md:h-10 md:text-[12.5px]
                    lg:h-11 lg:text-[14px]
                    2xl:h-13 2xl:text-[15px]
                    min-[2000px]:h-16 min-[2000px]:text-[18px] min-[2000px]:px-8 cursor-pointer font-medium"
                >
                  <SlidersHorizontal className="w-4 h-4 min-[2000px]:w-8 min-[2000px]:h-8" />
                  <span className="whitespace-nowrap">
                    {showFilters ? "Hide Filters" : "Show Filters"}
                  </span>
                </button>
              </div>

              {/* Search expanded to touch the edge of the tablet screen */}
              <div className="relative flex items-center shrink-0 flex-1 md:flex-1 xl:w-72 transition-all min-w-[150px] sm:min-w-[180px]">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={handleSearchChange}
                  placeholder="Search Diamond..."
                  className="pl-8 pr-3 py-1.5 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#8C7A70] focus:border-[#8C7A70] text-[12px] md:text-sm w-full bg-white shadow-sm h-9 md:h-10 lg:h-11 font-medium"
                />
                <Search className="w-4 h-4 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* GROUP 2 (Row 2 on Tablet/1024px): Action Buttons Centered */}
            <div className="flex items-center gap-2 sm:gap-4 w-full md:w-full xl:w-auto justify-center xl:justify-end shrink-0">
              <button
                onClick={() => setIsSaveModalOpen(true)}
                className="flex items-center justify-center gap-1 sm:gap-2 text-gray-800 bg-[#F4F4F5] rounded-lg hover:bg-[#e4e4e7] transition-colors font-medium whitespace-nowrap border border-transparent
                  h-9 text-[11px] px-3 sm:px-4
                  md:h-10 md:text-[12.5px]
                  lg:h-11 lg:text-[14px]
                  2xl:h-13 2xl:text-[15px]
                  min-[2000px]:h-16 min-[2000px]:text-[18px] min-[2000px]:px-8 cursor-pointer"
              >
                <BookmarkPlus className="w-4 h-4 sm:w-5 sm:h-5 min-[2000px]:w-8 min-[2000px]:h-8 text-gray-700" />
                <span className="hidden sm:block">Save New Search</span>
              </button>

              {savedSearchId && hasFiltersChanged && (
                <button
                  onClick={handleUpdateSavedSearch}
                  disabled={isSaving}
                  className="flex items-center justify-center gap-1 sm:gap-2 text-white bg-[#7B5E3B] rounded-lg hover:bg-[#6A5032] transition-colors font-medium whitespace-nowrap shadow-md border border-transparent animate-in fade-in slide-in-from-right-2 duration-300
                    h-9 text-[11px] px-3 sm:px-4
                    md:h-10 md:text-[12.5px]
                    lg:h-11 lg:text-[14px]
                    2xl:h-13 2xl:text-[15px]
                    min-[2000px]:h-16 min-[2000px]:text-[18px] min-[2000px]:px-8 cursor-pointer"
                >
                  <BookmarkPlus className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>Edit</span>
                  {isSaving && <div className="ml-1 w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                </button>
              )}

              <button
                onClick={() =>
                  setViewMode((prev) => (prev === "list" ? "grid" : "list"))
                }
                className={`flex items-center justify-center gap-1 sm:gap-2 rounded-lg transition border border-transparent ml-1 sm:ml-2
                  h-9 text-[11px] px-3 sm:px-4
                  md:h-10 md:text-[12.5px]
                  lg:h-11 lg:text-[14px]
                  2xl:h-13 2xl:text-[15px]
                  min-[2000px]:h-16 min-[2000px]:text-[18px] min-[2000px]:px-8
                  ${viewMode === "grid"
                    ? "bg-[#292735] text-white hover:bg-[#1f1d29] cursor-pointer"
                    : "bg-gray-200 text-black hover:bg-gray-300 cursor-pointer"
                  }`}
              >
                <img
                  src={viewMode === "list" ? ChangeViewIcon : ChangeViewGridIcon}
                  alt="Change View"
                  className="w-4 h-4 sm:w-5 sm:h-5 min-[2000px]:w-8 min-[2000px]:h-8"
                />
                <span className="hidden sm:block font-medium">
                  Change View
                </span>
              </button>

              {/* <button className="flex items-center justify-center gap-1 sm:gap-2 bg-[#755f53] text-white px-3 sm:px-4 md:px-5 py-1.5 sm:py-2 h-[34px] sm:h-[40px] rounded-lg hover:bg-[#614e44] transition-colors font-medium text-sm md:text-base whitespace-nowrap ml-1 sm:ml-2 shadow-sm">
                <PlusCircle className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                <span className="hidden sm:block">Bulk Actions</span>
              </button> */}
            </div>
          </div>

          {/* Diamond Data Section */}
          <div className="flex-1 p-4 overflow-hidden flex flex-col min-w-0 relative">
            {loading && (
              <div className="absolute inset-0 bg-white/50 z-10 flex items-center justify-center backdrop-blur-sm">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7B5E3B]"></div>
              </div>
            )}
            {displayDiamonds.length > 0 ? (
              viewMode === "list" ? <DiamondTable diamonds={displayDiamonds} /> : <DiamondGrid diamonds={displayDiamonds} />
            ) : !loading && (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-500 py-20">
                <img src={reyu} alt="No diamonds" className="w-16 h-16 mb-4 opacity-30 object-contain" />
                <p className="text-lg font-medium font-poppins text-gray-400">No diamonds found</p>
                <p className="text-sm font-poppins text-gray-400">Try adjusting your filters to find what you're looking for.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <SaveSearchModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        onSave={handleSaveSearch}
      />
    </div>
  );
}