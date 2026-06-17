import { useState } from "react";
import { X } from "lucide-react";

interface SaveSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (searchName: string) => void;
}

export default function SaveSearchModal({ isOpen, onClose, onSave }: SaveSearchModalProps) {
  const [searchName, setSearchName] = useState("");

  if (!isOpen) return null;

  const noLeadingSpace = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.target.value = e.target.value.replace(/^\s+/, "");
    setSearchName(e.target.value);
  };

  const trimOnBlur = () => {
    setSearchName(prev => prev.trim());
  };

  const handleSave = () => {
    if (!searchName.trim()) return;
    onSave(searchName.trim());
    setSearchName("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md my-auto">
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 font-poppins">Save Current Search</h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-4">
          <p className="text-sm text-gray-600 mb-4 font-poppins">
            Enter a name for your search to easily run it later from your Saved Searches page.
          </p>
          <div className="mb-4">
            <label htmlFor="searchName" className="block text-sm font-medium text-gray-700 mb-1 font-poppins">
              Search Name
            </label>
            <input
              id="searchName"
              type="text"
              value={searchName}
              onChange={noLeadingSpace}
              onBlur={trimOnBlur}
              placeholder="e.g., Round 1-2ct Premium"
              className="w-full border border-gray-300 rounded focus:ring-1 focus:ring-[#8C7A70] focus:border-[#8C7A70] px-3 py-2 text-sm"
              autoFocus
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-100">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 border border-gray-300 rounded transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!searchName.trim()}
            className="px-4 py-2 text-sm font-medium text-white bg-[#7B5E3B] hover:bg-[#6A5032] rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            Save Search
          </button>
        </div>
      </div>
    </div>
  );
}
