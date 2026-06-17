import { useDispatch, useSelector } from "react-redux";
import { setFilter } from "../../../../redux/diamondsfilter/diamondfilterSlice";
import type { RootState } from "../../../../redux/store";

const ShowOnlyFilter = () => {
  const dispatch = useDispatch();
  const { filterConfig, activeFilters = {} } = useSelector((state: RootState) => state.diamondFilter);
  
  const backendShowOnly = filterConfig?.showOnly || [];
  
  const availabilityStatus = activeFilters.availabilityStatus || "";

  const handleToggle = (val: string) => {
    if (val.toLowerCase() === "available") {
      dispatch(setFilter({ key: "availabilityStatus", value: availabilityStatus === "Available" ? "" : "Available" }));
    } else {
      const current = activeFilters.showOnly || [];
      const next = current.includes(val) ? current.filter((v: string) => v !== val) : [...current, val];
      dispatch(setFilter({ key: "showOnly", value: next }));
    }
  };
  return (
    <div className="w-full bg-white border-b border-[#F3F3F3] px-4 sm:px-6 py-2">
      <p className="text-[16px] sm:text-[18px] md:text-[19px] font-poppins text-[#1F1F1F] mb-1">
        Show Only
      </p>
      <div className="flex flex-wrap items-center gap-3 sm:gap-4">
        {backendShowOnly.map((opt) => (
          <label key={opt.value} className="flex items-center gap-2 cursor-pointer text-[12px] sm:text-[13px] text-[#BDBDBD] font-poppins">
            <input 
              type="checkbox" 
              checked={opt.value === "available" ? availabilityStatus === "Available" : (activeFilters.showOnly || []).includes(opt.value)}
              onChange={() => handleToggle(opt.value)}
              className="w-3.5 h-3.5 accent-[#7B5E3B]" 
            />
            {opt.label}
          </label>
        ))}
      </div>
    </div>
  );
};

export default ShowOnlyFilter;