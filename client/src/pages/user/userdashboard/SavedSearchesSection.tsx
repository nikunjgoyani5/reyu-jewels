import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Search, Trash2, ChevronRight, Bookmark, Filter } from "lucide-react";
import { type SavedSearch } from "./dashboard.types";
import { deleteSavedSearchRequest } from "../../../redux/userDashboard/userDashboardSlice";

interface SavedSearchesSectionProps {
  searches: SavedSearch[];
}

const SavedSearchesSection: React.FC<SavedSearchesSectionProps> = ({ searches }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Local state for UI responsiveness (optional, Redux will handle actual state)
  const [items, setItems] = useState<SavedSearch[]>(searches);

  React.useEffect(() => {
    setItems(searches);
  }, [searches]);

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this saved search?")) {
      dispatch(deleteSavedSearchRequest(id));
    }
  };
  const handleRunSearch = (search: SavedSearch) => {
    const params = new URLSearchParams();
    Object.entries(search.filters).forEach(([k, v]) => {
      if (Array.isArray(v)) {
        v.forEach(val => {
          if (val) params.append(k, val.toString());
        });
      } else if (v !== undefined && v !== null && v !== "") {
        params.append(k, v.toString());
      }
    });
    // Use the route provided by the user for diamond listing
    navigate(`/diamonds/listing?${params.toString()}`);
  };

  const renderFilterValue = (value: any) => {
    if (Array.isArray(value)) return value.join(', ');
    return value.toString();
  }

  return (
    <section className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden font-poppins h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-[#F8F9FC]/50">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg bg-[#F0F7FF] flex items-center justify-center">
            <Bookmark className="w-5 h-5 text-[#4A90E2]" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-black">Saved Searches</h2>
            <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wider">Your personal alerts</p>
          </div>
        </div>
        <button
          onClick={() => navigate("/user/saved-searches")}
          className="flex items-center gap-1.5 bg-white border border-slate-100 rounded-lg px-3.5 py-2 text-[12px] font-bold text-gray-600 hover:bg-[#F1F5F9] transition-all active:scale-95 shadow-sm cursor-pointer"
        >
          View All <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto max-h-100">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400 px-6 text-center">
            <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mb-4">
              <Bookmark className="w-8 h-8 opacity-20" />
            </div>
            <p className="text-[15px] font-semibold text-slate-600">No saved searches yet</p>
            <p className="text-[13px] text-slate-400 mt-1">When you save a search, it will appear here for quick access.</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-50">
            {items.map((search) => (
              <li
                key={search.id}
                className="flex items-center justify-between gap-4 px-6 py-5 hover:bg-slate-50/50 transition-colors group"
              >
                {/* Left */}
                <div className="flex-1 min-w-0 max-w-[80%]">
                  <p className="font-bold text-black text-[14px] truncate group-hover:text-[#B88F5F] transition-colors">{search.name}</p>
                  {/* Filter Pills */}
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {Object.entries(search.filters)
                      .filter(([key, value]) => key !== "_id" && (Array.isArray(value) ? value.length > 0 : !!value))
                      .slice(0, 4) // Show only first 4 filters to avoid clutter
                      .map(([key, value]) => (
                        <span
                          key={key}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F1F5F9] text-slate-600 text-[11px] font-bold border border-slate-200/50"
                        >
                          <Filter className="w-2.5 h-2.5 opacity-60" />
                          <span className="capitalize opacity-60 font-medium">{key}:</span> {renderFilterValue(value)}
                        </span>
                      ))
                    }
                    {Object.keys(search.filters).filter(k => k !== "_id").length > 4 && (
                      <span className="text-[11px] text-gray-400 font-medium self-center ml-1">
                        +{Object.keys(search.filters).filter(k => k !== "_id").length - 4} more
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-gray-400 mt-2 font-medium">
                    Saved on {new Date(search.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </p>
                </div>
 
                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleRunSearch(search)}
                    className="flex items-center gap-1.5 px-4 h-9 rounded-lg bg-[#70563F] text-white hover:bg-[#357ABD] text-[12px] font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5" />
                    Run
                  </button>
                  <button
                    onClick={() => handleDelete(search.id)}
                    className="flex items-center justify-center w-9 h-9 rounded-lg text-slate-300 hover:bg-red-50 hover:text-red-500 transition-all border border-transparent hover:border-red-100 cursor-pointer"
                    title="Delete search"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

export default SavedSearchesSection;
