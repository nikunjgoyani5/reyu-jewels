import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setFilter, resetFilters } from "../../../../redux/diamondsfilter/diamondfilterSlice";
import type { RootState } from "../../../../redux/store";
import { getShapeImage, shapeImageMap } from "../../../../assets/shapes/shapeImages";
import shape1 from "../../../../assets/shapes/shape1.png"; // Fallback import if needed

const caratRanges = [
  "0.10–0.19",
  "0.20–0.29",
  "0.30–0.39",
  "0.40–0.49",
  "0.50–0.69",
  "0.70–0.89",
  "0.90–0.99",
  "1.00–1.49",
  "1.50–1.99",
  "2.00–2.99",
  "3.00–3.99",
  "4.00–4.99",
  "5.00–5.99",
  "6.00–7.99",
  "8.00–9.99",
  "10+",
];

interface SingleStoneProps {
  onReset: () => void;
  onApply: () => void;
  layout?: "default" | "sidebar";
  type?: "natural" | "lab";
}

const SingleStone = ({
  onReset,
  onApply,
  layout = "default",
  type = "natural",
}: SingleStoneProps) => {
  const isSidebar = layout === "sidebar";
  const { filterConfig, activeFilters = {} } = useSelector((state: RootState) => state.diamondFilter);

  const selectedShapeValues = Array.isArray(activeFilters.shape) ? activeFilters.shape : (activeFilters.shape ? [activeFilters.shape] : []);
  const selectedStoneType = activeFilters.stoneType || "single"; // default
  const minCarat = activeFilters.minCarat || "";
  const maxCarat = activeFilters.maxCarat || "";
  const selectedCarats = Array.isArray(activeFilters.caratRange) ? activeFilters.caratRange : (activeFilters.caratRange ? [activeFilters.caratRange] : []);
  const selectedGrowthTypes = Array.isArray(activeFilters.growthType) ? activeFilters.growthType : (activeFilters.growthType ? [activeFilters.growthType] : []);

  const [lastClickedIndex, setLastClickedIndex] = useState<number | null>(null);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const backendShapes = filterConfig?.shape || [];
  const backendStoneTypes = filterConfig?.stoneType || [];

  const toggleShape = (val: string) => {
    const next = selectedShapeValues.includes(val)
      ? selectedShapeValues.filter((v: string) => v !== val)
      : [...selectedShapeValues, val];
    dispatch(setFilter({ key: "shape", value: next }));
  };

  const toggleGrowthType = (val: string) => {
    const next = selectedGrowthTypes.includes(val)
      ? selectedGrowthTypes.filter((v: string) => v !== val)
      : [...selectedGrowthTypes, val];
    dispatch(setFilter({ key: "growthType", value: next }));
  };

  const toggleCarat = (range: string, index: number) => {
    const isSelected = selectedCarats.includes(range);
    const nextRange = isSelected
      ? selectedCarats.filter((v: string) => v !== range)
      : [...selectedCarats, range];

    dispatch(setFilter({ key: "caratRange", value: nextRange }));
    setLastClickedIndex(null); // Disable range-filling behavior

    // Update Min/Max Input Boxes based on the new selection
    if (nextRange.length > 0) {
      // Sort selected ranges based on their index in caratRanges to find overall min/max
      const sortedNext = [...nextRange].sort((a, b) => caratRanges.indexOf(a) - caratRanges.indexOf(b));
      
      const firstRange = sortedNext[0].split("–")[0].replace("+", "").trim();
      const lastRangeFull = sortedNext[sortedNext.length - 1];
      const lastRangeSplit = lastRangeFull.split("–");
      const maxVal = lastRangeSplit.length > 1 
        ? lastRangeSplit[1].trim() 
        : lastRangeSplit[0].replace("+", "").trim();

      dispatch(setFilter({ key: "minCarat", value: firstRange }));
      dispatch(setFilter({ key: "maxCarat", value: maxVal }));
    } else {
      dispatch(setFilter({ key: "minCarat", value: "" }));
      dispatch(setFilter({ key: "maxCarat", value: "" }));
    }
  };

  const handleApplyFilters = () => {
    onApply();
  };

  const [searchParams, setSearchParams] = useSearchParams();

  const handleReset = () => {
    dispatch(resetFilters());
    setLastClickedIndex(null);
    const params = new URLSearchParams();
    if (type) params.set("type", type);
    setSearchParams(params);
    onReset();
  };

  return (
    <>
      <div className="w-full bg-[#EDF2F2] border-b border-[#E5E5E5]">
        {/* TOP ROW: Responsive Layout for buttons */}
        <div className={`flex gap-4 py-3 px-4 lg:py-4 lg:pr-5 lg:pl-6 2xl:pt-5 2xl:pb-5 2xl:pr-7.5 2xl:pl-11.25 min-[2000px]:py-6 min-[2000px]:px-10 min-[2000px]:max-w-[1800px] min-[2000px]:mx-auto 
          ${layout === "sidebar" ? "flex-col items-stretch" : "flex-row flex-wrap lg:flex-nowrap items-center justify-center lg:justify-between"}`}>

          {/* LEFT: Stone Type & Growth Type Buttons */}
          <div className={`${layout === "sidebar" ? "grid grid-cols-2" : "flex flex-wrap lg:flex-nowrap items-center"} gap-2 min-[2000px]:gap-3 overflow-x-auto pb-1 lg:pb-0 scrollbar-hide`}>
            {(backendStoneTypes.length > 0 ? backendStoneTypes : [
              { label: "Natural Diamonds", value: "Natural" },
              { label: "Lab Grown", value: "Lab Grown" }
            ])
              .filter((st: any) => st.value.toLowerCase() !== "pair")
              .map((st: any) => {
                const isActive = selectedStoneType === st.value;
                return (
                  <button
                    key={st.value}
                    onClick={() => dispatch(setFilter({ key: "stoneType", value: st.value }))}
                    className={`rounded-md font-medium font-poppins whitespace-nowrap transition-colors
                      h-10 text-[10px] px-4 
                      lg:h-12 lg:text-[12px] lg:px-6
                      2xl:h-14 2xl:text-[13px] 2xl:px-8
                      min-[2000px]:h-18 min-[2000px]:text-[16px] min-[2000px]:px-10 cursor-pointer
                      ${isActive ? "bg-[#7B5E3B] text-white" : "bg-[#EAE3DB] text-[#4F4F4F]"}`}
                  >
                    {st.label}
                  </button>
                );
              })}

            {/* CVD and HPHT buttons for Lab Diamonds */}
            {(type === "lab" || selectedStoneType === "Lab Grown") && (
              <>
                {["CVD", "HPHT"].map((gt) => {
                  const isActive = selectedGrowthTypes.includes(gt);
                  return (
                    <button
                      key={gt}
                      onClick={() => toggleGrowthType(gt)}
                      className={`rounded-md font-medium font-poppins whitespace-nowrap transition-colors
                        h-10 text-[10px] px-4 
                        lg:h-12 lg:text-[12px] lg:px-6
                        2xl:h-14 2xl:text-[13px] 2xl:px-8
                        min-[2000px]:h-18 min-[2000px]:text-[16px] min-[2000px]:px-10 cursor-pointer
                        ${isActive ? "bg-[#7B5E3B] text-white shadow-sm" : "bg-[#EAE3DB] text-[#4F4F4F]"}`}
                    >
                      {gt}
                    </button>
                  );
                })}
              </>
            )}
          </div>

          {/* RIGHT: Action Buttons - Vertical on Desktop, Side-by-side on 4K */}
          <div className={`flex flex-row gap-2 lg:gap-3 2xl:gap-3 items-center
            ${layout === "sidebar" ? "grid grid-cols-2 pt-0 border-t-0 w-full" : "lg:flex-row lg:justify-center lg:items-end min-[2000px]:items-center"}`}>
            <button
              onClick={handleReset}
              className={`rounded-md font-medium bg-[#EAE3DB] text-[#4F4F4F] font-poppins whitespace-nowrap shadow-sm
                h-9 text-[9.5px] ${layout === "sidebar" ? "px-2" : "px-4"}
                md:h-10 md:text-[10.5px] md:px-5
                lg:h-11 lg:text-[11.5px] lg:px-6 
                2xl:h-13 2xl:text-[12.5px] 2xl:px-8 cursor-pointer
                min-[2000px]:h-16 min-[2000px]:text-[15.5px] min-[2000px]:px-10 min-[2000px]:min-w-[180px] 
                text-center`}
            >
              Reset All
            </button>
            <button
              onClick={handleApplyFilters}
              className={`rounded-md font-medium bg-[#7B5E3B] text-white font-poppins whitespace-nowrap shadow-md active:scale-95 transition-all
                h-9 text-[9.5px] ${layout === "sidebar" ? "px-2" : "px-4"}
                md:h-10 md:text-[10.5px] md:px-5
                lg:h-11 lg:text-[11.5px] lg:px-6 
                2xl:h-13 2xl:text-[12.5px] 2xl:px-8 cursor-pointer
                min-[2000px]:h-16 min-[2000px]:text-[15.5px] min-[2000px]:px-10 min-[2000px]:min-w-[180px] 
                text-center`}
            >
              Apply Filters
            </button>
          </div>
        </div>

        <div className="mx-3 mb-6 lg:mx-4 lg:mb-8 2xl:mx-8 2xl:mb-10 min-[2000px]:mx-12">
          <div
            className={`flex flex-col gap-4 
              2xl:gap-6.25
            `}
          >
            {/* SHAPE BOX */}
            <div className="bg-white flex flex-col w-full pt-1 px-1 lg:flex-3 lg:min-w-0 2xl:pt-0.5 2xl:px-0.5 border border-[#E5E5E5] rounded-sm min-[2000px]:pt-1 min-[2000px]:px-1.5">
              <p className="font-semibold mb-1 font-poppins text-[14px] lg:text-[15px] 2xl:text-[16px] min-[2000px]:text-[20px] px-1">
                Shapes
              </p>
              <div className={`grid gap-1 bg-white px-0 lg:px-1 flex-1 content-start overflow-hidden pb-1 justify-items-center
                min-[1900px]:gap-1
                ${isSidebar
                  ? "grid-cols-3 sm:grid-cols-4 min-[2000px]:grid-cols-5"
                  : "grid-cols-4 md:grid-cols-6 lg:grid-cols-5 xl:grid-cols-10 min-[1900px]:!grid-cols-[repeat(15,minmax(0,1fr))]"
                }`}>
                {backendShapes.map((item, index) => {
                  const isSelected = selectedShapeValues.includes(item.value);
                  return (
                    <div
                      key={index}
                      onClick={() => toggleShape(item.value)}
                      className={`flex flex-col items-center justify-center p-0 gap-y-1.5 min-[2000px]:gap-y-4 border cursor-pointer group transition-all duration-300 ease-in-out aspect-square w-full
                        ${isSelected
                          ? "bg-[#7B5E3B] border-[#7B5E3B] text-white shadow-md"
                          : "bg-[#F9F9F9] border-[#F3F3F3] hover:bg-[#F3EBE3] hover:border-[#7B5E3B] hover:text-[#7B5E3B]"
                        }`}
                    >
                      <img
                        src={getShapeImage(item.value)}
                        alt={item.label}
                        className={`object-contain transition-all duration-300 w-[42%] h-[42%] min-[1900px]:w-[50%] min-[1900px]:h-[50%]
                          ${isSelected
                            ? "brightness-0 invert opacity-100"
                            : "opacity-70 group-hover:opacity-100"
                          }`}
                      />
                      <span
                        className={`font-poppins text-center leading-[1.1] uppercase tracking-wider transition-colors duration-300 w-full px-0.5
                          ${item.label.length > 12
                            ? "text-[6px] lg:text-[6.5px] xl:text-[7px] min-[1900px]:text-[12px]"
                            : "text-[7px] lg:text-[7.5px] xl:text-[8px] min-[1900px]:text-[14px]"}
                          opacity-80 ${isSelected ? "text-white font-semibold opacity-100" : "text-gray-500 group-hover:text-[#7B5E3B] group-hover:opacity-100"}`}
                      >
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CARAT BOX */}
            <div className="bg-white border border-[#E5E5E5] flex flex-col w-full px-2 pt-2 pb-3 lg:pb-4 lg:flex-2 lg:min-w-0 2xl:pt-4 2xl:pb-6 rounded-sm min-[2000px]:pt-6 min-[2000px]:px-6 min-[2000px]:pb-8">
              <p className="font-semibold mb-2 font-poppins text-[14px] lg:text-[15px] 2xl:text-[16px] min-[2000px]:text-[20px] px-1">
                Carat
              </p>

              {/* Min / Max inputs updated with state */}
              <div className="flex flex-col sm:flex-row items-stretch gap-2 lg:gap-3 2xl:gap-4 min-[2000px]:gap-6 mb-3 pr-1 min-[2000px]:max-w-[600px]">
                <input
                  type="number"
                  placeholder="Min"
                  value={minCarat}
                  onKeyDown={(e) => ["-", "e", "E"].includes(e.key) && e.preventDefault()}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val !== "" && Number(val) < 0) return;
                    dispatch(setFilter({ key: "minCarat", value: val }));
                  }}
                  autoComplete="off"
                  className="flex-1 w-full min-w-0 border border-gray-300 rounded-md bg-white outline-none
                    focus:ring-1 focus:ring-[#7B5E3B] font-poppins
                    h-10 text-[10px] px-3
                    lg:h-12 lg:text-[12px]
                    2xl:h-14 2xl:text-[13px]
                    min-[2000px]:h-18 min-[2000px]:text-[16px]"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={maxCarat}
                  onKeyDown={(e) => ["-", "e", "E"].includes(e.key) && e.preventDefault()}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val !== "" && Number(val) < 0) return;
                    dispatch(setFilter({ key: "maxCarat", value: val }));
                  }}
                  autoComplete="off"
                  className="flex-1 w-full min-w-0 border border-gray-300 rounded-md bg-white outline-none 
                    focus:ring-1 focus:ring-[#7B5E3B] font-poppins
                    h-10 text-[10px] px-3
                    lg:h-12 lg:text-[12px]
                    2xl:h-14 2xl:text-[13px]
                    min-[2000px]:h-18 min-[2000px]:text-[16px]"
                />
              </div>

              <div className={`grid gap-1.5 lg:gap-2 2xl:gap-3 min-[2000px]:gap-4 pr-1 pb-1 mt-auto ${isSidebar
                ? "grid-cols-2 min-[2000px]:grid-cols-2"
                : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                }`}>
                {caratRanges.map((range, index) => {
                  const isSelected = selectedCarats.includes(range);
                  return (
                    <button
                      key={range}
                      onClick={() => toggleCarat(range, index)}
                      className={`border rounded-md font-poppins font-medium transition-all duration-300 w-full min-w-0 h-11 lg:h-14 2xl:h-16 min-[2000px]:h-20 text-[11px] lg:text-[13px] 2xl:text-[15px] min-[2000px]:text-[18px] cursor-pointer ${isSelected ? "bg-[#7B5E3B] border-[#7B5E3B] text-white shadow-sm" : "border-gray-300 text-gray-700 hover:border-[#7B5E3B] hover:text-[#7B5E3B]"}`}
                    >
                      {range}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SingleStone;
