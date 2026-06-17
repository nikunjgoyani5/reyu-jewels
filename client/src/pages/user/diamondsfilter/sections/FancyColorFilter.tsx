import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setFilter } from "../../../../redux/diamondsfilter/diamondfilterSlice";
import type { RootState } from "../../../../redux/store";
import { diamondColorImageMap, getColorImage } from "../../../../assets/diamonds/diamondImages";
import other from "../../../../assets/diamonds/other.png";

const Checkbox = ({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) => (
  <label className="flex items-center gap-2 cursor-pointer select-none
    text-[11px] lg:text-[12px] 2xl:text-[13px]
    text-[#4F4F4F] font-poppins">
    <div
      onClick={onChange}
      className={`flex items-center justify-center cursor-pointer transition-all duration-200 rounded-[3px]
        w-3.5 h-3.5 lg:w-3.75 lg:h-3.75 2xl:w-4 2xl:h-4
        border-2
        ${checked ? "bg-[#7B5E3B] border-[#7B5E3B]" : "bg-white border-[#BDBDBD]"}`}
    >
      {checked && (
        <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
          <path
            d="M1 4L3.5 6.5L9 1"
            stroke="white"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
    {label}
  </label>
);


interface ColorFilterProps {
  onReset?: () => void;
  onApply?: () => void;
  layout?: "default" | "sidebar";
}

const ColorFilter = ({ onReset, onApply, layout = "default" }: ColorFilterProps) => {
  const isSidebar = layout === "sidebar";
  const dispatch = useDispatch();
  const { filterConfig, activeFilters = {} } = useSelector((state: RootState) => state.diamondFilter);

  const [activeTab, setActiveTab] = useState<"White" | "Fancy">("White");

  // Sync tab with activeFilters when it changes (for saved searches)
  useEffect(() => {
    if (activeFilters.colorType === "Fancy") {
      setActiveTab("Fancy");
    } else if (activeFilters.colorType === "White") {
      setActiveTab("White");
    }
  }, [activeFilters.colorType]);

  const noBGM = activeFilters.bgm || false;
  const colorEnhanced = activeFilters.treat === true || activeFilters.treat === "true";

  const selectedLetters = Array.isArray(activeFilters.whiteColor) ? activeFilters.whiteColor : (activeFilters.whiteColor ? [activeFilters.whiteColor] : []);
  const selectedColors = Array.isArray(activeFilters.fancyPrimaryColor) ? activeFilters.fancyPrimaryColor : (activeFilters.fancyPrimaryColor ? [activeFilters.fancyPrimaryColor] : []);
  const selectedOvertones = Array.isArray(activeFilters.overtone) ? activeFilters.overtone : (activeFilters.overtone ? [activeFilters.overtone] : []);
  const selectedIntensities = Array.isArray(activeFilters.fancyIntensity) ? activeFilters.fancyIntensity : (activeFilters.fancyIntensity ? [activeFilters.fancyIntensity] : []);

  const WHITE_LETTERS = filterConfig?.color?.map(o => o.value) || [];
  const FANCY_COLORS = filterConfig?.fancyColor?.map(o => ({ name: o.value, img: getColorImage(o.value) })) || [];
  const OVERTONES = filterConfig?.overtone?.map(o => o.value) || [];
  const INTENSITIES = filterConfig?.intensity?.map(o => o.value) || [];

  const toggleLetter = (letter: string) => {
    const next = selectedLetters.includes(letter) ? selectedLetters.filter((v: string) => v !== letter) : [...selectedLetters, letter];
    dispatch(setFilter({ key: "whiteColor", value: next }));
    dispatch(setFilter({ key: "colorType", value: "White" }));
  };

  const toggleIndexSet = (
    index: string,
    key: string
  ) => {
    const current = activeFilters[key] || [];
    const next = current.includes(index) ? current.filter((v: string) => v !== index) : [...current, index];
    dispatch(setFilter({ key, value: next }));
    dispatch(setFilter({ key: "colorType", value: "Fancy" }));
  };

  const toggleStringSet = (
    value: string,
    key: string
  ) => {
    const current = activeFilters[key] || [];
    const next = current.includes(value) ? current.filter((v: string) => v !== value) : [...current, value];
    dispatch(setFilter({ key, value: next }));
    dispatch(setFilter({ key: "colorType", value: "Fancy" }));
  };

  return (
    <div className="bg-white border-b border-[#F3F3F3]
      mx-3 lg:mx-4 2xl:mx-8 min-[2000px]:mx-12 rounded-lg shadow-sm border border-gray-100 mt-4
      px-3 py-3
      lg:px-5 lg:py-3
      2xl:px-6 2xl:py-3">

      <div className="flex items-center gap-4 mb-3">
        {(["White", "Fancy"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`font-poppins font-medium transition-colors duration-200 pb-0.5
              text-[14px] lg:text-[16px] 2xl:text-[19px] min-[2000px]:text-[24px]
              ${activeTab === tab
                ? "text-[#7B5E3B] border-b-2 border-[#7B5E3B] cursor-pointer"
                : "text-[#1F1F1F] cursor-pointer"
              }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 lg:gap-4 2xl:gap-5 mb-4">
        <Checkbox checked={noBGM} onChange={() => dispatch(setFilter({ key: "bgm", value: !noBGM }))} label="No BGM" />
        <Checkbox
          checked={colorEnhanced}
          onChange={() => dispatch(setFilter({ key: "treat", value: !colorEnhanced }))}
          label="Color Enhanced"
        />
      </div>

      {activeTab === "White" && (
        <div className={`${isSidebar ? "grid grid-cols-4" : "flex flex-wrap"} gap-2`}>
          {WHITE_LETTERS.map((letter) => {
            const isSelected = selectedLetters.includes(letter);
            return (
              <button
                key={letter}
                onClick={() => toggleLetter(letter)}
                className={`rounded-md font-medium font-poppins shadow-sm transition-all duration-200 flex items-center justify-center aspect-square
                  h-9 text-[9.5px] md:h-10 md:text-[10.5px] lg:h-11 lg:text-[11.5px] 2xl:h-13 2xl:text-[12.5px] min-[2000px]:h-16 min-[2000px]:text-[15.5px]
                  ${isSelected
                    ? "bg-[#7B5E3B] border-[#7B5E3B] text-white shadow-sm cursor-pointer"
                    : "bg-white border-gray-300 text-[#1F1F1F] hover:border-[#7B5E3B] hover:text-[#7B5E3B] cursor-pointer"
                  }`}
              >
                {letter}
              </button>
            );
          })}
        </div>
      )}

      {activeTab === "Fancy" && (
        <div className="space-y-4 lg:space-y-5 2xl:space-y-6">
          <div>
            <h3 className="font-medium font-poppins mb-3
              text-[14px] lg:text-[16px] 2xl:text-[18px] min-[2000px]:text-[22px]">
              Color
            </h3>
            <div className={`grid gap-2 
              grid-cols-[repeat(auto-fill,minmax(80px,1fr))]
              lg:grid-cols-[repeat(auto-fill,minmax(100px,1fr))]
              2xl:grid-cols-[repeat(auto-fill,minmax(110px,1fr))]
              min-[2000px]:grid-cols-[repeat(auto-fill,minmax(140px,1fr))]
            `}>
              {FANCY_COLORS.map((color, index) => {
                const isSelected = selectedColors.includes(color.name);
                return (
                  <div
                    key={index}
                    onClick={() => toggleIndexSet(color.name, "fancyPrimaryColor")}
                    className={`cursor-pointer flex flex-col items-center justify-center
                      border text-center transition-all duration-200 rounded-md
                      py-2 px-1 w-full min-h-[80px] lg:min-h-[100px] 2xl:min-h-[120px]
                      ${isSelected
                        ? "border-[#7B5E3B] bg-[#F5EFE8] ring-1 ring-[#7B5E3B] shadow-sm"
                        : "border-[#E5E5E5] bg-[#F9F9F9] hover:border-[#7B5E3B]"
                      }`}
                  >
                    <img
                      src={color.img}
                      alt={color.name}
                      className="object-contain mb-1 transition-opacity duration-200
                        w-8 h-8 lg:w-10 lg:h-10 2xl:w-12 2xl:h-12 min-[2000px]:w-16 min-[2000px]:h-16"
                    />
                    <p className="font-poppins text-black leading-tight
                      text-[9px] lg:text-[10px] 2xl:text-[12px] min-[2000px]:text-[15px]">
                      {color.name}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>


          <div>
            <h3 className="font-medium font-poppins mb-3
              text-[14px] lg:text-[16px] 2xl:text-[18px]">
              Overtone
            </h3>
            <div className={`grid gap-2 ${isSidebar
              ? "grid-cols-2"
              : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
              }`}>
              {OVERTONES.map((tone) => {
                const isSelected = selectedOvertones.includes(tone);
                return (
                  <button
                    key={tone}
                    onClick={() => toggleStringSet(tone, "overtone")}
                    className={`rounded-md border font-poppins font-medium transition-all duration-200
                      h-10 text-[10px] px-3 lg:h-12 lg:text-[12px] lg:px-4 2xl:h-14 2xl:text-[13px] 2xl:px-5
                      min-[2000px]:h-18 min-[2000px]:text-[16px] min-[2000px]:px-8
                      ${isSelected
                        ? "bg-[#7B5E3B] text-white border-[#7B5E3B] shadow-sm"
                        : "bg-gray-50 border-gray-200 text-[#1F1F1F] hover:border-[#7B5E3B]"
                      }`}
                  >
                    {tone}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="font-medium font-poppins mb-3
              text-[14px] lg:text-[16px] 2xl:text-[18px]">
              Intensity
            </h3>
            <div className={`grid gap-2 ${isSidebar
              ? "grid-cols-2"
              : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
              }`}>
              {INTENSITIES.map((intensity) => {
                const isSelected = selectedIntensities.includes(intensity);
                return (
                  <button
                    key={intensity}
                    onClick={() => toggleStringSet(intensity, "fancyIntensity")}
                    className={`border transition-all duration-200 rounded-md font-poppins font-medium
                      h-10 text-[10px] px-3 lg:h-12 lg:text-[12px] lg:px-4 2xl:h-14 2xl:text-[13px] 2xl:px-5
                      min-[2000px]:h-18 min-[2000px]:text-[16px] min-[2000px]:px-8
                      ${isSelected
                        ? "bg-[#7B5E3B] text-white border-[#7B5E3B] shadow-sm"
                        : "bg-gray-50 border-gray-200 text-[#1F1F1F] hover:border-[#7B5E3B]"
                      }`}
                  >
                    {intensity}
                  </button>
                );
              })}
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default ColorFilter;