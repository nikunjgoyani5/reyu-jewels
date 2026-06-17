import { useState, useEffect } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../../hooks/reduxHooks";
import { fetchWishlistRequest } from "../../../redux/wishlist/wishlistSlice";
import WishlistTable from "./sections/WishlistTable";
import WishlistGrid from "./sections/WishlistGrid";

import ChangeViewIcon from "../../../assets/images/changeview.png";
import ChangeViewGridIcon from "../../../assets/images/changeviewgrid.png";
import reyu from "../../../assets/diamonds/reyu.webp";

export default function WishlistPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");

  const { items: diamonds = [], pagination, loading } = useAppSelector((state) => state.wishlist);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    dispatch(fetchWishlistRequest({ page: currentPage, limit: itemsPerPage }));
  }, [dispatch, currentPage, itemsPerPage]);

  const total = pagination?.total || 0;
  const totalPages = pagination?.pages || 0;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + diamonds.length;

  return (
    <div className="min-h-screen w-full">

      {/* PAGE CONTAINER */}
      <div className="flex flex-col gap-4 px-3 sm:px-4 md:px-6 lg:px-8 py-4 max-w-400 mx-auto">

        {/* HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded shadow-sm">

          {/* LEFT SECTION */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">

            {/* GO BACK */}
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-[#70563F] font-bold text-sm transition-opacity cursor-pointer"
            >
              <i className="fa-solid fa-arrow-left"></i>
              Go Back
            </button>

          </div>

          {/* CHANGE VIEW BUTTON */}
          <div className="flex justify-start md:justify-end">

            <button
              onClick={() =>
                setViewMode((prev) => (prev === "list" ? "grid" : "list"))
              }
              className={`flex items-center justify-center
              gap-1 sm:gap-2
              px-2 sm:px-3 md:px-5
              py-1.5 sm:py-2
              rounded-lg
              transition
              min-w-10
              ${viewMode === "grid"
                  ? "bg-[#292735] text-white hover:bg-[#1f1d29] cursor-pointer"
                  : "bg-gray-200 text-black hover:bg-gray-300 cursor-pointer"
                }`}
            >
              <img
                src={viewMode === "list" ? ChangeViewIcon : ChangeViewGridIcon}
                alt="Change View"
                className="w-4 h-4 sm:w-5 sm:h-5"
              />
              <span className="hidden sm:block text-sm md:text-base font-medium">
                Change View
              </span>


            </button>

          </div>

        </div>

        {/* CONTENT */}
        <div className="w-full rounded shadow-sm min-h-[400px]">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#70563F]"></div>
            </div>
          ) : diamonds.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-20 bg-white rounded shadow-sm">
              <img src={reyu} alt="Empty wishlist" className="w-16 h-16 mb-4 opacity-30 object-contain" />
              <p className="text-gray-500 mb-4 text-lg font-poppins">Your wishlist is empty.</p>
              <button
                onClick={() => navigate("/user/natural-diamonds")}
                className="px-6 py-2 bg-[#70563F] text-white rounded hover:bg-[#5c4d3c] transition cursor-pointer"
              >
                Browse Diamonds
              </button>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              {viewMode === "list" ? (
                <WishlistTable diamonds={diamonds} />
              ) : (
                <WishlistGrid diamonds={diamonds} />
              )}
            </div>
          )}
        </div>

        {/* PAGINATION */}
        {diamonds.length > 0 && (
          <div className="px-4 py-5 bg-white border border-stone-100 rounded shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
            <p className="text-sm text-stone-400 font-medium">
              Showing{" "}
              <span className="font-bold text-stone-800">{total > 0 ? startIndex + 1 : 0}</span>
              {" – "}
              <span className="font-bold text-stone-800">{endIndex}</span>
              {" of "}
              <span className="font-bold text-stone-800">{total}</span> diamonds
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="w-10 h-10 flex items-center justify-center bg-white border border-stone-200 rounded-xl text-stone-500 hover:border-[#70563F] hover:text-[#70563F] disabled:opacity-30 disabled:pointer-events-none transition-all shadow-sm cursor-pointer"
              >
                <ChevronLeft size={18} />
              </button>

              <div className="flex gap-1">
                {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
                  const pageNum = i + 1;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-10 h-10 rounded-xl text-sm font-bold transition-all cursor-pointer ${pageNum === currentPage
                        ? "bg-[#70563F] text-white shadow-md shadow-[#70563F]/25"
                        : "bg-white border border-stone-200 text-slate-600 hover:border-[#70563F] hover:text-[#70563F]"
                        }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                {totalPages > 5 && (
                  <span className="flex items-end px-1 text-slate-400">...</span>
                )}
              </div>

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="w-10 h-10 flex items-center justify-center bg-white border border-stone-200 rounded-xl text-stone-500 hover:border-[#70563F] hover:text-[#70563F] disabled:opacity-30 disabled:pointer-events-none transition-all shadow-sm cursor-pointer"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}