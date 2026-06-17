import { useState, useRef, useEffect } from "react";

import { MapPin, User, Search } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { setFilter } from "../../../../redux/diamondsfilter/diamondfilterSlice";
import type { RootState } from "../../../../redux/store";
import { useNavigate } from "react-router-dom";
import { countries } from "../../../../utils/constants/countries";


const VALIDATION_PATTERNS = {
  TOTAL_PRICE: { value: /^\d+(\.\d{1,2})?$/, message: "Invalid price format" },
  LOCATION_SEARCH: { value: /^[a-zA-Z\s,]*$/, message: "Invalid location format" },
  SUPPLIER_SEARCH: { value: /^[a-zA-Z0-9\s]*$/, message: "Invalid supplier format" },
};

const validateRange = (min: number, max: number, name: string) => {
  if (min > 0 && max > 0 && min > max) return `${name} min cannot be greater than max`;
  return true;
};

interface AdditionalFiltersProps {
  type?: "natural" | "lab";
  layout?: "default" | "sidebar";
  onReset?: () => void;
  onApply?: () => void;
}

const SectionHeading = ({ children }: { children: React.ReactNode }) => (
  <h3 className="font-medium font-poppins
    text-[14px] mb-2
    lg:text-[16px] lg:mb-2
    2xl:text-[19px] 2xl:mb-3
    min-[1500px]:text-[24px] min-[1500px]:mb-5">
    {children}
  </h3>
);

export default function AdditionalFilters({
  type = "natural",
  layout = "default",
  onReset,
  onApply,
}: AdditionalFiltersProps) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { filterConfig, activeFilters = {} } = useSelector((state: RootState) => state.diamondFilter);

  const selectedFluor = Array.isArray(activeFilters.fluorIntensity) ? activeFilters.fluorIntensity : (activeFilters.fluorIntensity ? [activeFilters.fluorIntensity] : []);
  const selectedLabs = Array.isArray(activeFilters.lab) ? activeFilters.lab : (activeFilters.lab ? [activeFilters.lab] : []);
  const selectedGrowth = Array.isArray(activeFilters.growthType) ? activeFilters.growthType : (activeFilters.growthType ? [activeFilters.growthType] : []);
  // const selectedTreatment = Array.isArray(activeFilters.treat) ? activeFilters.treat : (activeFilters.treat ? [activeFilters.treat] : []);

  const minPrice = activeFilters.minTotalPrice || "";
  const maxPrice = activeFilters.maxTotalPrice || "";
  const location = activeFilters.location || "";
  const supplier = activeFilters.supplier || "";
  const depthMin = activeFilters.minDepth || "";
  const depthMax = activeFilters.maxDepth || "";
  const tableMin = activeFilters.minTable || "";
  const tableMax = activeFilters.maxTable || "";
  const lengthMin = activeFilters.minMeasLength || "";
  const lengthMax = activeFilters.maxMeasLength || "";
  const widthMin = activeFilters.minMeasWidth || "";
  const widthMax = activeFilters.maxMeasWidth || "";
  const heightMin = activeFilters.minMeasHeight || "";
  const heightMax = activeFilters.maxMeasHeight || "";
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredCountries = countries.filter(c =>
    c.name.toLowerCase().includes(location.toLowerCase())
  );


  const FLUORESCENCE = filterConfig?.fluorescence?.map(o => o.value) || [];
  const LABS = filterConfig?.lab?.map(o => o.value) || [];
  const GROWTH_TYPES = ["CVD", "HPHT"];
  // const TREATMENTS   = filterConfig?.treat?.map((o: any) => o.value) || []; 

  const toggle = (
    value: string,
    state: string[],
    key: string
  ) => {
    const next = state.includes(value) ? state.filter((v) => v !== value) : [...state, value];
    dispatch(setFilter({ key, value: next }));
  };

  const validateFields = () => {
    const newErrors: Record<string, string> = {};
    if (minPrice && !VALIDATION_PATTERNS.TOTAL_PRICE.value.test(minPrice))
      newErrors.minPrice = VALIDATION_PATTERNS.TOTAL_PRICE.message;
    if (maxPrice && !VALIDATION_PATTERNS.TOTAL_PRICE.value.test(maxPrice))
      newErrors.maxPrice = VALIDATION_PATTERNS.TOTAL_PRICE.message;
    const priceRange = validateRange(Number(minPrice), Number(maxPrice), "Price");
    if (priceRange !== true) newErrors.priceRange = priceRange;
    if (location && !VALIDATION_PATTERNS.LOCATION_SEARCH.value.test(location))
      newErrors.location = VALIDATION_PATTERNS.LOCATION_SEARCH.message;
    if (supplier && !VALIDATION_PATTERNS.SUPPLIER_SEARCH.value.test(supplier))
      newErrors.supplier = VALIDATION_PATTERNS.SUPPLIER_SEARCH.message;
    const depthRange = validateRange(Number(depthMin), Number(depthMax), "Depth");
    if (depthRange !== true) newErrors.depth = depthRange;
    const tableRange = validateRange(Number(tableMin), Number(tableMax), "Table");
    if (tableRange !== true) newErrors.table = tableRange;
    const lengthRange = validateRange(Number(lengthMin), Number(lengthMax), "Length");
    if (lengthRange !== true) newErrors.length = lengthRange;
    const widthRange = validateRange(Number(widthMin), Number(widthMax), "Width");
    if (widthRange !== true) newErrors.width = widthRange;
    const heightRange = validateRange(Number(heightMin), Number(heightMax), "Height");
    if (heightRange !== true) newErrors.height = heightRange;
    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      if (onApply) onApply();
    }
  };



  const btnBase =
    "rounded-md border font-poppins font-medium transition-all duration-200 cursor-pointer " +
    "h-10 text-[10px] px-3 shadow-sm min-w-[45px] whitespace-nowrap " +
    "lg:h-12 lg:text-[12px] lg:px-4 " +
    "2xl:h-14 lg:text-[13px] 2xl:px-5 " +
    "min-[2000px]:h-18 min-[2000px]:text-[16px] min-[2000px]:px-8";

  const btnSelected = "bg-[#7B5E3B] text-white border-[#7B5E3B]";
  const btnUnselected = "bg-white text-[#1F1F1F] border-[#E5E5E5] hover:border-[#7B5E3B] hover:text-[#7B5E3B]";


  return (

    <div className="w-full mt-4 lg:mt-5 space-y-3 lg:space-y-4 2xl:space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-100
        mx-3 lg:mx-4 2xl:mx-8 min-[2000px]:mx-12
        p-1 lg:p-2 2xl:p-3">

        <div className={`flex flex-col gap-4 lg:gap-6 2xl:gap-8
          ${layout === "sidebar" ? "2xl:flex-col" : "2xl:flex-row 2xl:justify-between"} min-[1500px]:gap-12`}>

          {/* Fluorescence */}
          <div className="2xl:flex-1">
            <SectionHeading>Fluorescence</SectionHeading>
            <div className={`${layout === "sidebar" ? "grid grid-cols-2" : "flex flex-wrap"} gap-2`}>
              {FLUORESCENCE.map((item) => (
                <button
                  key={item}
                  onClick={() => toggle(item, selectedFluor, "fluorIntensity")}
                  className={`${btnBase} ${selectedFluor.includes(item) ? btnSelected : btnUnselected} ${layout === "sidebar" ? "w-full" : ""}`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Lab */}
          <div className="2xl:flex-1">
            <SectionHeading>Lab</SectionHeading>
            <div className={`${layout === "sidebar" ? "grid grid-cols-2" : "flex flex-wrap"} gap-2`}>
              {LABS.map((lab) => (
                <button
                  key={lab}
                  onClick={() => toggle(lab, selectedLabs, "lab")}
                  className={`${btnBase} ${selectedLabs.includes(lab) ? btnSelected : btnUnselected} ${layout === "sidebar" ? "w-full" : ""}`}
                >
                  {lab}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>


      <div className="bg-white rounded-lg shadow-sm border border-gray-100
        mx-3 lg:mx-4 2xl:mx-8 min-[2000px]:mx-12
        p-3 space-y-3 lg:space-y-4">

        <div className={`grid gap-4 lg:gap-6 items-end ${layout === "sidebar" ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-2"}`}>
          <div className="flex-1 w-full">
            <SectionHeading>Total Price</SectionHeading>
            <div className="flex gap-3 lg:gap-4 w-full min-[2000px]:max-w-200">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onKeyDown={(e) => ["-", "e", "E"].includes(e.key) && e.preventDefault()}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val !== "" && Number(val) < 0) return;
                  dispatch(setFilter({ key: "minTotalPrice", value: val }));
                }}
                autoComplete="off"
                className="w-full border border-gray-300 rounded-md bg-white outline-none 
                  focus:ring-1 focus:ring-[#7B5E3B] font-poppins
                  h-10 text-[10px] px-4 
                  lg:h-12 lg:text-[12px]
                  2xl:h-14 2xl:text-[13px]
                  min-[2000px]:h-18 min-[2000px]:text-[16px] min-[2000px]:px-8"
              />
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onKeyDown={(e) => ["-", "e", "E"].includes(e.key) && e.preventDefault()}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val !== "" && Number(val) < 0) return;
                  dispatch(setFilter({ key: "maxTotalPrice", value: val }));
                }}
                autoComplete="off"
                className="w-full border border-gray-300 rounded-md bg-white outline-none 
                  focus:ring-1 focus:ring-[#7B5E3B] font-poppins
                  h-10 text-[10px] px-4 
                  lg:h-12 lg:text-[12px]
                  2xl:h-14 2xl:text-[13px]
                  min-[2000px]:h-18 min-[2000px]:text-[16px] min-[2000px]:px-8"
              />
            </div>
          </div>

          <div className="flex-1 w-full min-[2000px]:max-w-200">
            <SectionHeading>Location</SectionHeading>
            <div className="relative w-full" ref={dropdownRef}>
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 2xl:w-5 2xl:h-5 pointer-events-none z-10" />
              <input
                type="text"
                placeholder="Search by Location"
                value={location}
                onFocus={() => setIsDropdownOpen(true)}
                onChange={(e) => {
                  dispatch(setFilter({ key: "location", value: e.target.value }));
                  setIsDropdownOpen(true);
                }}
                autoComplete="off"
                className="w-full border border-gray-300 rounded-md bg-[#F6F6F6] outline-none
                  focus:ring-1 focus:ring-[#7B5E3B] font-poppins
                  h-10 text-[10px] pr-2 pl-9
                  lg:h-12 lg:text-[12px] lg:pr-3 lg:pl-10
                  2xl:h-14 2xl:text-[13px] 2xl:pr-3 2xl:pl-11
                  min-[2000px]:h-18 min-[2000px]:text-[16px] min-[2000px]:pl-14"
              />
              {isDropdownOpen && filteredCountries.length > 0 && (
                <div className="absolute top-full left-0 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-[100] max-h-60 overflow-y-auto">
                  {filteredCountries.map((c) => (
                    <div
                      key={c.iso}
                      className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-[12px] font-poppins text-gray-700 transition-colors cursor-pointer"
                      onClick={() => {
                        dispatch(setFilter({ key: "location", value: c.name }));
                        setIsDropdownOpen(false);
                      }}
                    >
                      {c.name}
                    </div>
                  ))}
                </div>
              )}
            </div>


            {errors.location && (
              <p className="text-red-500 text-[10px] lg:text-[11px] mt-1 absolute left-0 top-full">{errors.location}</p>
            )}
          </div>
        </div>



        {/* Growth Type & Treatment removed as they are redundant with the top section */}
      </div>


      <div className="bg-white rounded-lg shadow-sm border border-gray-100
        mx-3 lg:mx-4 2xl:mx-8 min-[2000px]:mx-12
        p-3 space-y-3 lg:space-y-4">

        <div>
          <SectionHeading>Measurements</SectionHeading>
          <div className={`grid gap-4 lg:gap-5 2xl:gap-6 mt-3 ${layout === "sidebar"
            ? "grid-cols-2"
            : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 min-[2000px]:grid-cols-5"
            }`}>

            {/* Reusable pair style */}
            {[
              { minVal: lengthMin, minKey: "minMeasLength", maxVal: lengthMax, maxKey: "maxMeasLength", minPh: "Length Min", maxPh: "Length Max" },
              { minVal: depthMin, minKey: "minDepth", maxVal: depthMax, maxKey: "maxDepth", minPh: "Depth Min", maxPh: "Depth Max" },
              { minVal: tableMin, minKey: "minTable", maxVal: tableMax, maxKey: "maxTable", minPh: "Table Min", maxPh: "Table Max" },
              { minVal: widthMin, minKey: "minMeasWidth", maxVal: widthMax, maxKey: "maxMeasWidth", minPh: "Width Min", maxPh: "Width Max" },
              { minVal: heightMin, minKey: "minMeasHeight", maxVal: heightMax, maxKey: "maxMeasHeight", minPh: "Height Min", maxPh: "Height Max" },
            ].map(({ minVal, minKey, maxVal, maxKey, minPh, maxPh }) => (
              <div key={minPh} className={`flex gap-2 lg:gap-3 w-full group min-[2000px]:max-w-150 ${layout === "sidebar" ? "flex-col" : "flex-col sm:flex-row"}`}>
                <input
                  type="number"
                  placeholder={minPh}
                  value={minVal}
                  onKeyDown={(e) => ["-", "e", "E"].includes(e.key) && e.preventDefault()}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val !== "" && Number(val) < 0) return;
                    dispatch(setFilter({ key: minKey, value: val }));
                  }}
                  autoComplete="off"
                  className="w-full border border-gray-300 rounded-md bg-white outline-none
                    focus:ring-1 focus:ring-[#7B5E3B] font-poppins
                    h-10 text-[10px] px-3 placeholder:text-[9px]
                    lg:h-12 lg:text-[12px]
                    2xl:h-14 2xl:text-[13px]
                    min-[2000px]:h-18 min-[2000px]:text-[16px] min-[2000px]:px-6 min-[2000px]:placeholder:text-[14px]"
                />
                <input
                  type="number"
                  placeholder={maxPh}
                  value={maxVal}
                  onKeyDown={(e) => ["-", "e", "E"].includes(e.key) && e.preventDefault()}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val !== "" && Number(val) < 0) return;
                    dispatch(setFilter({ key: maxKey, value: val }));
                  }}
                  autoComplete="off"
                  className="w-full border border-gray-300 rounded-md bg-white outline-none
                    focus:ring-1 focus:ring-[#7B5E3B] font-poppins
                    h-10 text-[10px] px-3 placeholder:text-[9px]
                    lg:h-12 lg:text-[12px]
                    2xl:h-14 2xl:text-[13px]
                    min-[2000px]:h-18 min-[2000px]:text-[16px] min-[2000px]:px-6 min-[2000px]:placeholder:text-[14px]"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action Button: Only Apply Filters - MOVED OUTSIDE AS REQUESTED */}
      <div className="flex justify-center sm:justify-end px-3 lg:px-4 2xl:px-8 min-[2000px]:px-12 pb-4">
        <button
          onClick={validateFields}
          className="w-full sm:w-auto px-6 py-2.5 
            lg:px-8 lg:py-3 
            2xl:px-10 2xl:py-4 
            min-[2000px]:px-12 min-[2000px]:py-5 
            rounded-md font-semibold bg-[#7B5E3B] text-white font-poppins whitespace-nowrap 
            text-[13px] lg:text-[15px] 2xl:text-[17px] min-[2000px]:text-[20px] 
            text-center shadow-md hover:bg-[#5E472D] transition-colors cursor-pointer"
        >
          Apply Filters
        </button>
      </div>
    </div>
  );
}