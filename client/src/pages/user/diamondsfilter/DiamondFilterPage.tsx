import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchFilterConfigRequest, fetchDiamondsRequest, setFilter } from "../../../redux/diamondsfilter/diamondfilterSlice";
import type { RootState } from "../../../redux/store";
import AdditionalFilters from "./sections/AdditionalFilters";
import CutPolishSymmetry from "./sections/CutPolishSymmetry";
import ColorFilter from "./sections/FancyColorFilter";
import ShowOnly from "./sections/ShowOnly";
import SingleStone from "./sections/SingleStone";

interface DiamondFilterPageProps {
  type: "natural" | "lab";
  layout?: "default" | "sidebar";
}

const DiamondFilterPage = ({ type, layout = "default" }: DiamondFilterPageProps) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { activeFilters = {} } = useSelector((state: RootState) => state.diamondFilter);
  const [resetKey, setResetKey] = useState(0);

  useEffect(() => {
    dispatch(fetchFilterConfigRequest());
  }, [dispatch, type]);

  const handleReset = () => {
    setResetKey((k) => k + 1);
  };

  const handleApply = () => {
    // Clear search term when applying regular filters to start fresh
    dispatch(setFilter({ key: "search", value: "" }));

    // Create a copy of activeFilters WITHOUT the search term for the new query
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { search, ...filtersWithoutSearch } = activeFilters;

    const query = new URLSearchParams();

    Object.keys(filtersWithoutSearch).forEach((key) => {
      const val = filtersWithoutSearch[key];
      // Skip stoneType=single as it's the default
      if (key === "stoneType" && val === "single") return;

      if (Array.isArray(val)) {
        val.forEach((v) => query.append(key, v));
      } else if (val !== undefined && val !== null && val !== "") {
        query.set(key, String(val));
      }
    });

    // Reset to page 1 on new filter
    query.set("page", "1");

    if (layout === "default") {
      navigate(`/diamonds/listing?type=${type}&${query.toString()}`);
    } else {
      // In sidebar mode, fetch immediately AND update URL instantly
      dispatch(fetchDiamondsRequest(filtersWithoutSearch));
      // Update URL search params instantly for better navigation persistence
      const newParams = new URLSearchParams(query.toString());
      newParams.set("type", type);
      navigate(`/diamonds/listing?${newParams.toString()}`, { replace: true });
    }
  };

  const baseKey = `${type}-${resetKey}`;

  return (
    <div className="w-full bg-[#EDF2F2] rounded-lg shadow-sm border border-gray-200">
      <ShowOnly />

      <SingleStone
        key={`single-${baseKey}`}
        onReset={handleReset}
        onApply={handleApply}
        layout={layout}
        type={type}
      />

      <ColorFilter
        key={`color-${baseKey}`}
        onReset={handleReset}
        onApply={handleApply}
        layout={layout}
      />

      <CutPolishSymmetry
        key={`cps-${baseKey}`}
        type={type}
        onReset={handleReset}
        onApply={handleApply}
        layout={layout}
      />

      <AdditionalFilters
        key={`add-${baseKey}`}
        type={type}
        onReset={handleReset}
        onApply={handleApply}
        layout={layout}
      />
    </div>
  );
};

export default DiamondFilterPage;