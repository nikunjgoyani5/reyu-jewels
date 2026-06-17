import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import type { RootState } from "../../../../redux/store";

export default function PaginationBar() {
  const { pagination, diamondsTotal } = useSelector((state: RootState) => state.diamondFilter);
  const [searchParams, setSearchParams] = useSearchParams();

  if (!pagination || diamondsTotal === 0) return null;

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", page.toString());
    setSearchParams(params);
  };

  const currentPage = pagination.page || 1;
  const totalPages = pagination.totalPages || 1;
  const limit = pagination.limit || 10;
  
  const startEntry = (currentPage - 1) * limit + 1;
  const endEntry = Math.min(currentPage * limit, diamondsTotal);

  return (
    <div className="border-t p-3 flex flex-col sm:flex-row items-center justify-between text-sm text-gray-600 bg-gray-50 border-gray-200 mt-auto rounded-b-md w-full gap-4">
      <div className="text-center sm:text-left">
        Showing <span className="font-semibold text-gray-900">{startEntry}</span> to <span className="font-semibold text-gray-900">{endEntry}</span> of <span className="font-semibold text-gray-900">{diamondsTotal}</span> entries
      </div>
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 w-full sm:w-auto justify-center sm:justify-end">
        <button 
          disabled={!pagination.hasPrev}
          onClick={() => handlePageChange(currentPage - 1)}
          className="px-3 py-1.5 border border-gray-300 bg-white rounded hover:bg-gray-50 disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
        >
          Previous
        </button>
        
        <div className="flex items-center gap-1">
          {currentPage > 2 && (
            <>
              <button 
                onClick={() => handlePageChange(1)} 
                className="px-3 py-1.5 border border-gray-300 bg-white rounded hover:bg-gray-50 transition-colors hidden xs:block"
              >
                1
              </button>
              {currentPage > 3 && <span className="px-1 hidden xs:block">...</span>}
            </>
          )}

          {currentPage > 1 && (
            <button 
              onClick={() => handlePageChange(currentPage - 1)} 
              className="px-3 py-1.5 border border-gray-300 bg-white rounded hover:bg-gray-50 transition-colors cursor-pointer"
            >
              {currentPage - 1}
            </button>
          )}

          <button className="px-3 py-1.5 border border-[#8C7A70] rounded bg-[#8C7A70] text-white font-medium">
            {currentPage}
          </button>

          {currentPage < totalPages && (
            <button 
              onClick={() => handlePageChange(currentPage + 1)} 
              className="px-3 py-1.5 border border-gray-300 bg-white rounded hover:bg-gray-50 transition-colors cursor-pointer"
            >
              {currentPage + 1}
            </button>
          )}

          {currentPage < totalPages - 1 && (
            <>
              {currentPage < totalPages - 2 && <span className="px-1 hidden xs:block">...</span>}
              <button 
                onClick={() => handlePageChange(totalPages)} 
                className="px-3 py-1.5 border border-gray-300 bg-white rounded hover:bg-gray-50 transition-colors hidden xs:block"
              >
                {totalPages}
              </button>
            </>
          )}
        </div>

        <button 
          disabled={!pagination.hasNext}
          onClick={() => handlePageChange(currentPage + 1)}
          className="px-3 py-1.5 border border-gray-300 bg-white rounded hover:bg-gray-50 disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
        >
          Next
        </button>
      </div>
    </div>
  );
}