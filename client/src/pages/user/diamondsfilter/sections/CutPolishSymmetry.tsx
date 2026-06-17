import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setFilter } from "../../../../redux/diamondsfilter/diamondfilterSlice";
import type { RootState } from "../../../../redux/store";

type SpecialOption = "3X" | "3VG+" | "8X" | "3X+";

type SpecialConfigType = {
  natural: Partial<Record<SpecialOption, string[]>>;
  lab: Partial<Record<SpecialOption, string[]>>;
};

const SPECIAL_CONFIG: SpecialConfigType = {
  natural: {
    "3X": ["Ideal", "Excellent"],
    "3VG+": ["Ideal", "Excellent", "Very Good"],
  },
  lab: {
    "8X": ["Ideal"],
    "3X+": ["Ideal", "Excellent"],
    "3VG+": ["Ideal", "Excellent", "Very Good"],
  },
};

interface CutPolishSymmetryProps {
  type?: "natural" | "lab";
  layout?: "default" | "sidebar";
  onReset?: () => void;
  onApply?: () => void;
}

export default function CutPolishSymmetry({
  type = "natural",
  layout = "default",
  onReset,
  onApply,
}: CutPolishSymmetryProps) {
  const dispatch = useDispatch();
  const { filterConfig, activeFilters = {} } = useSelector((state: RootState) => state.diamondFilter);

  const selectedCut = activeFilters.cut || [];
  const selectedPolish = activeFilters.polish || [];
  const selectedSymmetry = activeFilters.symmetry || [];

  const heartsArrows = activeFilters.heartsArrows || false;
  const [special, setSpecial] = useState<string | null>(null);
  const specialOptions: Partial<Record<SpecialOption, string[]>> = SPECIAL_CONFIG[type];

  // Sync special groupings with activeFilters (for saved searches)
  useEffect(() => {
    let found: string | null = null;
    Object.entries(specialOptions).forEach(([opt, grades]) => {
      if (!grades) return;
      // Check if current selections exactly match this special option
      const cutMatch = selectedCut.length === grades.length && selectedCut.every((v: string) => grades.includes(v));
      const polMatch = selectedPolish.length === grades.length && selectedPolish.every((v: string) => grades.includes(v));
      const symMatch = selectedSymmetry.length === grades.length && selectedSymmetry.every((v: string) => grades.includes(v));

      if (cutMatch && polMatch && symMatch) {
        found = opt;
      }
    });
    setSpecial(found);
  }, [selectedCut, selectedPolish, selectedSymmetry, specialOptions]);

  const cutGrades = filterConfig?.cut?.map(o => o.value) || [];
  const polishGrades = filterConfig?.polish?.map(o => o.value) || [];
  const symmetryGrades = filterConfig?.symmetry?.map(o => o.value) || [];

  const getGradesForSection = (section: "cut" | "polish" | "symmetry") => {
    if (section === "cut") return cutGrades;
    if (section === "polish") return polishGrades;
    return symmetryGrades;
  };

  const getSelectedForSection = (section: "cut" | "polish" | "symmetry") => {
    if (section === "cut") return selectedCut;
    if (section === "polish") return selectedPolish;
    return selectedSymmetry;
  };

  const toggle = (section: "cut" | "polish" | "symmetry", value: string) => {
    const current = getSelectedForSection(section);
    const next = current.includes(value) ? current.filter((v: string) => v !== value) : [...current, value];
    dispatch(setFilter({ key: section, value: next }));
  };

  const toggleSpecial = (value: SpecialOption) => {
    const grades = specialOptions[value] ?? [];
    if (special === value) {
      setSpecial(null);
      dispatch(setFilter({ key: "cut", value: [] }));
      dispatch(setFilter({ key: "polish", value: [] }));
      dispatch(setFilter({ key: "symmetry", value: [] }));
    } else {
      setSpecial(value);
      dispatch(setFilter({ key: "cut", value: grades }));
      dispatch(setFilter({ key: "polish", value: grades }));
      dispatch(setFilter({ key: "symmetry", value: grades }));
    }
  };

  const renderSection = (
    title: string,
    section: "cut" | "polish" | "symmetry",
  ) => (
    <div key={section}>
      <h4 className="font-medium font-poppins mb-2 lg:mb-3
        text-[14px] lg:text-[16px] 2xl:text-[19px]">
        {title}
      </h4>

      <div className={`${layout === "sidebar" ? "grid grid-cols-2" : "flex flex-wrap"} gap-2`}>
        {getGradesForSection(section).map((grade: string) => (
          <button
            key={grade}
            onClick={() => toggle(section, grade)}
            className={`rounded-md border font-poppins font-medium transition-all duration-200
              h-10 text-[10px] px-3 shadow-sm min-w-11.25 whitespace-nowrap
              lg:h-12 lg:text-[12px] lg:px-4
              2xl:h-14 2xl:text-[13px] 2xl:px-5
              min-[2000px]:h-18 min-[2000px]:text-[16px] min-[2000px]:px-8
              ${layout === "sidebar" ? "w-full" : ""}
              ${getSelectedForSection(section).includes(grade)
                ? "bg-[#7B5E3B] text-white border-[#7B5E3B] shadow-sm cursor-pointer"
                : "bg-white border-[#E5E5E5] text-[#1F1F1F] hover:border-[#7B5E3B] hover:text-[#7B5E3B] cursor-pointer"
              }`}
          >
            {grade}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="bg-white mt-4 lg:mt-5 rounded-lg shadow-sm border border-gray-100
      mx-3 lg:mx-4 2xl:mx-8 min-[2000px]:mx-12
      p-3 space-y-4
      lg:p-4 lg:space-y-5
      2xl:p-6 2xl:space-y-6">

      <h3 className="font-medium font-poppins
        text-[14px] lg:text-[16px] 2xl:text-[19px] min-[2000px]:text-[24px]">
        Cut, Polish, Symmetry
      </h3>

      <div className="flex flex-col gap-3 lg:gap-4 2xl:gap-5">

        <label className="flex items-center gap-2 cursor-pointer select-none
          text-[11px] lg:text-[12px] 2xl:text-[14px] font-poppins">
          <input
            type="checkbox"
            checked={heartsArrows}
            onChange={() => dispatch(setFilter({ key: "heartsArrows", value: !heartsArrows }))}
            className="cursor-pointer accent-[#7B5E3B]
              w-3.5 h-3.5 lg:w-3.75 lg:h-3.75 2xl:w-4 2xl:h-4"
          />
          Hearts and Arrows
        </label>

        <div className={`${layout === "sidebar" ? "grid grid-cols-2" : "flex flex-wrap"} gap-2 2xl:gap-3`}>
          {(Object.keys(specialOptions) as SpecialOption[]).map((option) => (
            <button
              key={option}
              onClick={() => toggleSpecial(option)}
              className={`rounded-[5px] border font-poppins font-medium transition-all duration-200
                px-4 h-10 text-[10px] min-w-15 whitespace-nowrap
                lg:h-12 lg:text-[12px] lg:px-4
                2xl:h-14 2xl:text-[13px] 2xl:px-5
                min-[2000px]:h-18 min-[2000px]:text-[16px] min-[2000px]:px-8
                ${layout === "sidebar" ? "w-full" : ""}
                ${special === option
                  ? "bg-[#7B5E3B] text-white border-[#7B5E3B] cursor-pointer"
                  : "bg-[#F0F0F0] border-[#E5E5E5] hover:border-[#7B5E3B] hover:text-[#7B5E3B] cursor-pointer"
                }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {renderSection("Cut", "cut")}
      {renderSection("Polish", "polish")}
      {renderSection("Symmetry", "symmetry")}
    </div>
  );
}