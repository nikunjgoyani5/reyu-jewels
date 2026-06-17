import type { Diamond } from "../../../../types/diamond.types";
import StatusIcon from "../../../../assets/images/Vector.png";

interface Props {
  diamond: Diamond
}

export default function DiamondHeader({ diamond }: Props) {
  // Add robust data guards
  const info = diamond?.diamondInformation || {
    shape: "-",
    carat: "-",
    whiteColor: "-",
    color: "-",
    clarity: "-",
    stoneId: "-"
  };
  const pricing = diamond?.pricing || {
    pricePerCarat: 0,
    totalPrice: 0
  };

  // Logic to show either White Color grade (e.g. D) or Fancy Color string (e.g. Fancy Intense Pink)
  const colorName = (info.whiteColor && info.whiteColor !== "-") ? info.whiteColor : (info.color || "-");

  return (
    <div className="w-full flex flex-col gap-3 sm:gap-4 min-w-0">

      {/* Top Card */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-5 min-w-0">

        {/* Title */}
        <h2 className="text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl font-semibold text-[#70563F] leading-tight whitespace-nowrap overflow-hidden text-ellipsis">
          {info.shape || "-"} {info.carat ? `${info.carat}ct` : ""} {colorName} {info.clarity || ""}
        </h2>

        {/* ID + Status */}
        <div className="flex items-center justify-between mt-3 sm:mt-4 gap-2 min-w-0">

          {/* ID */}
          <div className="flex items-center gap-1 shrink-0">
            <span className="font-normal text-xs sm:text-sm leading-none tracking-normal text-[#8492A6] whitespace-nowrap">
              Stone ID:
            </span>
            <span className="font-medium text-black text-xs sm:text-sm whitespace-nowrap">
              {info.stoneId || "-"}
            </span>
          </div>

          {/* Status */}
          <div className="flex items-center gap-1 shrink-0">
            <span className="text-[#8492A6] text-xs sm:text-sm whitespace-nowrap">Status:</span>
            <span className="font-medium text-black text-xs sm:text-sm whitespace-nowrap">
              {diamond?.availabilityStatus || "Available"}
            </span>
            <img src={StatusIcon} alt="status" className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
          </div>

        </div>

        {/* Last Refreshed */}
        <div className="flex flex-wrap items-center gap-1 mt-2 sm:mt-3">
          <span className="text-[#8492A6] text-xs sm:text-sm whitespace-nowrap">Last Refreshed:</span>
          <span className="font-medium text-black text-xs sm:text-sm whitespace-nowrap">
            {new Date().toLocaleDateString()}
          </span>
        </div>

      </div>

      {/* Price Card */}
      <div className="bg-white border border-gray-200 rounded-lg px-4 py-3">
        <div className="grid grid-cols-3 items-center">

          {/* Price — left */}
          <span className="text-[#8492A6] text-xs sm:text-sm font-medium whitespace-nowrap">
            Price
          </span>

          {/* P/ct — center */}
          <div className="flex flex-col items-center text-center">
            <span className="text-[#8492A6] text-xs sm:text-sm whitespace-nowrap">P/ct</span>
            <span className="text-xs sm:text-sm font-medium text-black whitespace-nowrap">
              ₹{Number(pricing.pricePerCarat || 0).toFixed(2)}
            </span>
          </div>

          {/* Total Price — right */}
          <div className="flex flex-col items-end text-right">
            <span className="text-[#8492A6] text-xs sm:text-sm whitespace-nowrap">Total Price</span>
            <span className="text-xs sm:text-sm font-medium text-black whitespace-nowrap">
              ₹{Number(pricing.totalPrice || 0).toFixed(2)}
            </span>
          </div>

        </div>
      </div>

    </div>
  )
}
