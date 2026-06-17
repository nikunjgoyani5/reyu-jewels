import React, { useState, useEffect, useRef } from 'react';
import {
  X, Calendar, IndianRupee, Hash,
  Check, ChevronRight, SlidersHorizontal, Plus,
} from 'lucide-react';

interface FilterPanelProps {
  onApply:  (filters: any) => void;
  onClear:  () => void;
  onClose:  () => void;
  initialFilters: any;
}

type FilterId = 'amount' | 'date' | 'diamonds';

const OPTS: {
  id:    FilterId;
  label: string;
  icon:  React.ElementType;
  ph:    [string, string];
  type:  'number' | 'date';
}[] = [
  { id: 'amount',   label: 'Budget',  icon: IndianRupee, ph: ['Min ₹',  'Max ₹'], type: 'number' },
  { id: 'date',     label: 'Date',    icon: Calendar,   ph: ['From',   'To'   ], type: 'date'   },
  { id: 'diamonds', label: 'Stones',  icon: Hash,       ph: ['Min',    'Max'  ], type: 'number' },
];

function getVal(id: FilterId, f: any) {
  if (id === 'amount')   return { min: f.minAmount   ?? '', max: f.maxAmount   ?? '' };
  if (id === 'date')     return { min: f.startDate   ?? '', max: f.endDate     ?? '' };
  if (id === 'diamonds') return { min: f.minDiamonds ?? '', max: f.maxDiamonds ?? '' };
  return { min: '', max: '' };
}

function setVal(id: FilterId, min: string, max: string, f: any) {
  const next = { ...f };
  if (id === 'amount')   { next.minAmount   = min; next.maxAmount   = max; }
  if (id === 'date')     { next.startDate   = min; next.endDate     = max; }
  if (id === 'diamonds') { next.minDiamonds = min; next.maxDiamonds = max; }
  return next;
}

function clearVal(id: FilterId, f: any) { return setVal(id, '', '', f); }
function isActive(id: FilterId, f: any) {
  const v = getVal(id, f); return !!(v.min || v.max);
}

function pillLabel(id: FilterId, f: any) {
  const v = getVal(id, f);
  if (id === 'amount')   return `₹${v.min || 0} – ₹${v.max || '∞'}`;
  if (id === 'date')     return `${v.min || '…'} → ${v.max || '…'}`;
  if (id === 'diamonds') return `${v.min || 0} – ${v.max || '∞'}`;
  return '';
}

const FilterPanel: React.FC<FilterPanelProps> = ({ onApply, onClear, onClose, initialFilters }) => {
  const [filters, setFilters] = useState(initialFilters);
  const [editing, setEditing] = useState<FilterId | null>(null);
  const [tempMin, setTempMin] = useState('');
  const [tempMax, setTempMax] = useState('');
  const minRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setFilters(initialFilters); }, [initialFilters]);
  useEffect(() => { if (editing) minRef.current?.focus(); }, [editing]);

  const activeCount = OPTS.filter(o => isActive(o.id, filters)).length;

  const startEdit = (id: FilterId) => {
    setEditing(id);
    const v = getVal(id, filters);
    setTempMin(v.min); setTempMax(v.max);
  };

  const confirmFilter = () => {
    if (!editing) return;
    setFilters((f: any) => setVal(editing, tempMin, tempMax, f));
    setEditing(null); setTempMin(''); setTempMax('');
  };

  const removeFilter = (e: React.MouseEvent, id: FilterId) => {
    e.stopPropagation();
    setFilters((f: any) => clearVal(id, f));
    if (editing === id) { setEditing(null); setTempMin(''); setTempMax(''); }
  };

  const resetAll = () => {
    const blank = { minAmount: '', maxAmount: '', startDate: '', endDate: '', minDiamonds: '', maxDiamonds: '' };
    setFilters(blank); setEditing(null); setTempMin(''); setTempMax('');
    onClear();
  };

  const currentOpt = OPTS.find(o => o.id === editing);

  return (
    <div className="w-full font-poppins">
      <div className="bg-white border border-[#EBE7DF] rounded-2xl overflow-hidden shadow-[0_2px_16px_rgba(184,146,74,0.06)]">

        {/* ══ TOP BAR ══ */}
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[#F0EDE8] bg-[#FDFCFA]">
          <div className="w-7 h-7 rounded-lg border border-[#EBE7DF] bg-white flex items-center justify-center flex-shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#90A1B9]" />
          </div>

          <span className="text-[13px] font-semibold text-[#1A1A1A]">Filters</span>

          {activeCount > 0 && (
            <span className="inline-flex items-center justify-center w-[18px] h-[18px] rounded-full bg-[#B8924A] text-white text-[10px] font-bold">
              {activeCount}
            </span>
          )}

          <div className="flex-1" />

          {activeCount > 0 && (
            <button
              onClick={resetAll}
              className="px-2.5 py-1.5 text-[11px] font-semibold text-[#90A1B9] hover:text-[#45556C] hover:bg-[#F5F0E8] rounded-lg transition-all cursor-pointer"
            >
              Clear all
            </button>
          )}

          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#C4CADA] hover:text-[#45556C] hover:bg-[#F5F0E8] transition-all group cursor-pointer"
          >
            <X className="w-3.5 h-3.5 group-hover:rotate-90 transition-transform duration-200" />
          </button>
        </div>

        {/* ══ BODY ══ */}
        <div className="flex flex-wrap items-center gap-3 px-4 py-3.5 min-h-[60px]">

          {/* Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {OPTS.map((opt) => {
              const Icon = opt.icon;
              const active = isActive(opt.id, filters);
              const isEditingThis = editing === opt.id;

              if (!active && !isEditingThis) {
                return (
                  <button
                    key={opt.id}
                    onClick={() => startEdit(opt.id)}
                    className="flex items-center gap-1.5 pl-2.5 pr-2 py-[5px] rounded-full border border-[#EBE7DF] bg-white text-[12px] font-medium text-[#90A1B9] hover:border-[#C9A84C] hover:text-[#7A5C28] hover:bg-[#FDFAF5] transition-all group/add cursor-pointer"
                  >
                    <Icon className="w-3.5 h-3.5 text-[#B0BAC9] group-hover/add:text-[#B8924A]" />
                    {opt.label}
                    <Plus className="w-2.5 h-2.5 text-[#C4CADA] group-hover/add:text-[#B8924A] transition-transform group-hover/add:rotate-90 duration-200" />
                  </button>
                );
              }

              if (isEditingThis) {
                return (
                  <button
                    key={opt.id}
                    onClick={() => { setEditing(null); setTempMin(''); setTempMax(''); }}
                    className="flex items-center gap-1.5 pl-2.5 pr-2.5 py-[5px] rounded-full bg-[#B8924A] border border-[#B8924A] text-[12px] font-semibold text-white cursor-pointer"
                  >
                    <Icon className="w-3.5 h-3.5 text-white/80" />
                    {opt.label}
                  </button>
                );
              }

              return (
                <button
                  key={opt.id}
                  onClick={() => startEdit(opt.id)}
                  className="flex items-center gap-1.5 pl-2.5 pr-1.5 py-[5px] rounded-full border border-[#DFC99A] bg-[#FBF6EE] text-[12px] font-medium text-[#7A5C28] hover:border-[#B8924A] transition-all cursor-pointer"
                >
                  <Icon className="w-3.5 h-3.5 text-[#B8924A]" />
                  <span>{opt.label}</span>
                  <span className="px-1.5 py-0.5 rounded-full bg-[#EBD99A]/40 text-[10px] font-semibold text-[#8B6A2A]">
                    {pillLabel(opt.id, filters)}
                  </span>
                  <span
                    role="button"
                    onClick={(e) => removeFilter(e, opt.id)}
                    className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-[#B8924A]/15 transition-colors cursor-pointer"
                  >
                    <X className="w-2.5 h-2.5 text-[#B8924A]" />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Input zone */}
          {editing && (
            <>
              <div className="hidden sm:block w-px h-6 bg-[#EBE7DF] self-center flex-shrink-0" />
              <div className="flex items-center gap-2 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center h-[34px] bg-[#F8F5F0] border border-[#EBE7DF] rounded-xl overflow-hidden focus-within:border-[#C9A84C] focus-within:ring-2 focus-within:ring-[#C9A84C]/10 transition-all">
                  <input
                    ref={minRef}
                    type={currentOpt?.type}
                    placeholder={currentOpt?.ph[0]}
                    value={tempMin}
                    onChange={(e) => setTempMin(e.target.value)}
                    className="w-24 sm:w-28 px-3 bg-transparent text-[12px] font-medium text-[#1A1A1A] placeholder:text-[#C4CADA] outline-none h-full"
                  />
                  <div className="px-1.5 flex-shrink-0 text-[#D4C4A8]">
                    <ChevronRight className="w-3 h-3" />
                  </div>
                  <div className="w-px h-full bg-[#EBE7DF]" />
                  <input
                    type={currentOpt?.type}
                    placeholder={currentOpt?.ph[1]}
                    value={tempMax}
                    onChange={(e) => setTempMax(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && confirmFilter()}
                    className="w-24 sm:w-28 px-3 bg-transparent text-[12px] font-medium text-[#1A1A1A] placeholder:text-[#C4CADA] outline-none h-full"
                  />
                  <button
                    onClick={confirmFilter}
                    className="w-9 h-full bg-[#B8924A] hover:bg-[#A07A3A] flex items-center justify-center transition-colors flex-shrink-0 cursor-pointer"
                    title="Confirm"
                  >
                    <Check className="w-3.5 h-3.5 text-white" />
                  </button>
                </div>
                <button
                  onClick={() => { setEditing(null); setTempMin(''); setTempMax(''); }}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-[#C4CADA] hover:text-[#45556C] hover:bg-[#F5F0E8] transition-all cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          )}
        </div>

        {/* ══ FOOTER ══ */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-[#F0EDE8] bg-[#FDFCFA]">
          <p className="text-[11px] text-[#90A1B9]">
            {activeCount === 0
              ? 'No filters applied'
              : <><span className="text-[#B8924A] font-semibold">{activeCount} filter{activeCount > 1 ? 's' : ''}</span> active — ready to apply</>
            }
          </p>
          <button
            onClick={() => onApply(filters)}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#1A1208] hover:bg-[#2C1F0A] text-white rounded-xl text-[12px] font-semibold transition-all active:scale-95 cursor-pointer"
          >
            Apply filters
            <ChevronRight className="w-3.5 h-3.5 text-[#C9A84C]" />
          </button>
        </div>

      </div>
    </div>
  );
};

export default FilterPanel;
