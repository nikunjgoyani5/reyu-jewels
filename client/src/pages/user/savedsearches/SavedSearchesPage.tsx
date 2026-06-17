import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Search, Play, Pencil, Trash2, Calendar, Clock, Bookmark, Sliders } from "lucide-react";
import type { RootState } from "../../../redux/store";
import {
  listSavedSearchesRequest,
  deleteSavedSearchRequest,
  updateSavedSearchRequest
} from "../../../redux/savedsearch/savedsearchSlice";

export default function SavedSearchesPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items: searches, loading } = useSelector((state: RootState) => state.savedSearch);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  useEffect(() => {
    dispatch(listSavedSearchesRequest({ page: 1, limit: 10 }));
  }, [dispatch]);

  const handleRunSearch = (search: any) => {
    // Construct search query from filters
    const query = new URLSearchParams();
    if (search.filters) {
      Object.entries(search.filters).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach(v => query.append(key, v));
        } else {
          query.append(key, String(value));
        }
      });
    }

    // Ensure 'type' is present from filters, or default to natural
    if (!query.has("type")) {
      query.set("type", "natural");
    }
    query.append("savedSearchId", search._id);
    query.append("savedSearchName", search.name);
    navigate(`/diamonds/listing?${query.toString()}`);
  };

  const handleDelete = (id: string) => {
    dispatch(deleteSavedSearchRequest(id));
  };

  const startEditing = (search: any) => {
    setEditingId(search._id);
    setEditName(search.name);
  };

  const noLeadingSpace = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.target.value = e.target.value.replace(/^\s+/, "");
    setEditName(e.target.value);
  };

  const trimOnBlur = () => {
    setEditName(prev => prev.trim());
  };

  const saveEdit = () => {
    if (!editName.trim() || !editingId) return;
    dispatch(updateSavedSearchRequest({ id: editingId, data: { name: editName.trim() } }));
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Never";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    }).format(date);
  };

  // Helper to generate a summary from filters object
  const getSummary = (filters: any) => {
    if (!filters || Object.keys(filters).length === 0) return "No specific filters applied";
    const entries = Object.entries(filters).filter(([_, val]) => {
      if (Array.isArray(val)) return val.length > 0;
      return val !== null && val !== undefined && val !== "" && val !== "all";
    });
    if (entries.length === 0) return "No specific filters applied";
    return entries
      .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(", ") : val}`)
      .join(" | ");
  };

  return (
    <div className="w-full h-full bg-[#FCFCFC] flex flex-col font-poppins min-h-screen">

      {/* HEADER SECTION */}
      <div className="bg-white px-4 md:px-6 py-6 border-b border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            Saved Filters
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Access and manage your frequently used diamond filter configurations.
          </p>
        </div>
        <button
          onClick={() => navigate("/diamonds/listing")}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-[#70563F] text-white rounded-md text-sm font-medium hover:bg-[#6A5032] transition-colors shadow-sm w-full md:w-auto cursor-pointer"
        >
          <Search className="w-4 h-4" />
          New Search
        </button>
      </div>

      {/* CONTENT REGION */}
      <div className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#70563F]"></div>
          </div>
        ) : searches.length === 0 ? (
          /* EMPTY STATE */
          <div className="flex flex-col items-center justify-center min-h-100 bg-white rounded-xl border border-gray-100 shadow-sm p-8 text-center">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
              <Bookmark className="w-10 h-10 text-gray-300" />
            </div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">No Saved Searches Yet</h2>
            <p className="text-gray-500 max-w-md mx-auto mb-8 text-sm leading-relaxed">
              You haven't saved any search configurations. Head over to the diamond search page, configure your desired filters, and click "Save Search" to easily rebuild them later.
            </p>
            <button
              onClick={() => navigate("/diamonds/listing")}
              className="px-6 py-2.5 bg-[#70563F] text-white rounded-lg text-sm font-medium hover:bg-[#6A5032] transition-all shadow-md hover:shadow-lg flex items-center gap-2 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              Start Searching Diamonds
            </button>
          </div>
        ) : (
          /* LIST STATE */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {searches.map(search => (
              <div
                key={search._id}
                className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col group"
              >
                {/* Search Header Info */}
                <div className="p-5 flex-1">

                  {editingId === search._id ? (
                    <div className="mb-4 flex flex-col">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">
                        Filter Name
                      </label>
                      <input
                        type="text"
                        value={editName}
                        onChange={noLeadingSpace}
                        onBlur={trimOnBlur}
                        className="w-full border border-[#8C7A70] rounded-md px-3 py-1.5 text-sm font-semibold text-gray-900 mb-2 focus:outline-none focus:ring-1 focus:ring-[#8C7A70]"
                        autoFocus
                      />
                      <div className="flex items-center gap-2">
                        <button
                          onClick={saveEdit}
                          disabled={!editName.trim()}
                          className="text-xs bg-[#7B5E3B] text-white px-2 py-1 rounded disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between mb-3 group/title">
                      <h3 className="font-semibold text-gray-900 text-base leading-tight truncate pr-2">
                        {search.name}
                      </h3>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => startEditing(search)}
                          className="text-gray-400 hover:text-[#7B5E3B] transition-colors p-1 cursor-pointer"
                          title="Edit Name"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleRunSearch(search)}
                          className="text-gray-400 hover:text-[#7B5E3B] transition-colors p-1 cursor-pointer"
                          title="Edit Filters"
                        >
                          <Sliders className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="bg-gray-50 rounded p-3 mb-4 relative group/summary">
                    <div className="flex justify-between items-start mb-1">
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Filters Summary
                      </p>
                      <button
                        onClick={() => handleRunSearch(search)}
                        className="text-[10px] text-[#7B5E3B] font-bold hover:underline transition-opacity cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                    <p className="text-sm text-gray-800 line-clamp-2 leading-relaxed">
                      {getSummary(search.filters)}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5 mt-auto">
                    <div className="flex items-center text-xs text-gray-500">
                      <Calendar className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
                      Created: <span className="text-gray-700 ml-1">{formatDate(search.createdAt)}</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-500">
                      <Clock className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
                      Last Updated: <span className="text-gray-700 ml-1">{formatDate(search.updatedAt)}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="border-t border-gray-100 p-3 bg-gray-50 flex items-center gap-2">
                  <button
                    onClick={() => handleRunSearch(search)}
                    className="flex-1 flex items-center justify-center gap-2 bg-[#70563F] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Run Search
                  </button>
                  <button
                    onClick={() => handleDelete(search._id)}
                    className="flex items-center justify-center p-2 text-gray-400 hover:bg-red-50 hover:text-red-500 border border-transparent hover:border-red-100 rounded-lg transition-colors shrink-0 cursor-pointer"
                    title="Delete Search"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
