import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, CheckCircle, XCircle } from "lucide-react";

interface OrderStatusDropdownProps {
  status: string;
  onChange: (newStatus: string) => void;
  disabled?: boolean;
}

const statusOptions = [
  { id: "Confirmed", label: "Confirmed", color: "text-emerald-700 bg-emerald-50 border-emerald-100 hover:bg-emerald-100", dot: "bg-emerald-500", icon: CheckCircle },
  { id: "Cancelled", label: "Cancelled", color: "text-rose-700 bg-rose-50 border-rose-100 hover:bg-rose-100", dot: "bg-rose-500", icon: XCircle },
];

const OrderStatusDropdown: React.FC<OrderStatusDropdownProps> = ({ status, onChange, disabled }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentOption = statusOptions.find(opt => opt.id === status) || {
    id: status,
    label: status,
    color: "text-slate-600 bg-slate-50 border-slate-100",
    dot: "bg-slate-400",
    icon: null
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${currentOption.color} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <div className={`w-1.5 h-1.5 rounded-full ${currentOption.dot} shadow-sm`} />
        {currentOption.label}
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-40 bg-white border border-slate-100 rounded-xl shadow-xl shadow-slate-200/50 p-1 z-[100] animate-in fade-in zoom-in duration-200">
          <div className="px-2 py-1.5 mb-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Change Status</span>
          </div>
          {statusOptions.map((option) => (
            <button
              key={option.id}
              onClick={() => {
                onChange(option.id);
                setIsOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 text-[13px] font-semibold rounded-lg transition-colors cursor-pointer
                ${status === option.id ? 'bg-slate-50 text-slate-800' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}
              `}
            >
              <div className={`w-2 h-2 rounded-full ${option.dot}`} />
              {option.label}
              {status === option.id && <div className="ml-auto w-1 h-1 rounded-full bg-slate-400" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderStatusDropdown;
