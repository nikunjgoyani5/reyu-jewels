import type { Diamond } from "../../../../types/diamond.types";

interface Props {
  diamond: Diamond
}

export default function ProductDetails({ diamond }: Props) {
  const info = diamond?.diamondInformation || {
    lab: "-",
    certificateNumber: "-",
    shape: "-",
    carat: "-",
    colorType: "-",
    whiteColor: "-",
    color: "-",
    clarity: "-",
    cut: "-",
    polish: "-",
    symmetry: "-",
    fluorIntensity: "-",
    location: "-",
    proportions: { depth: "-", table: "-" },
    girdle: { description: "-" },
    culet: "-",
    measurement: { length: { min: 0, max: 0 }, width: 0, height: 0 },
    milky: "-",
    growthType: "-",
    description: "-"
  };

  const leftFields: [string, string, boolean][] = [
    ["Lab", String(info.lab || "-"), false],
    ["Report#", String(info.certificateNumber || "-"), false],
    ["Shape", String(info.shape || "-"), false],
    ["Carat", String(info.carat || "-"), false],
    ["Color Type", String(info.colorType || "-"), false],
  ];

  if (info.colorType?.toLowerCase() === 'white' || info.whiteColor !== "-") {
    leftFields.push(["White Color", String(info.whiteColor || info.color || "-"), false]);
  }

  if (info.colorType?.toLowerCase() === 'fancy' || info.fancyPrimaryColor !== "-" || info.fancyIntensity !== "-") {
    leftFields.push(["Fancy Color", String(info.fancyPrimaryColor || "-"), false]);
    leftFields.push(["Intensity", String(info.fancyIntensity || "-"), false]);
  }

  leftFields.push(
    ["Color", String(info.color || "-"), false],
    ["Clarity", String(info.clarity || "-"), false],
    ["Cut", String(info.cut || "-"), false],
    ["Polish", String(info.polish || "-"), false],
    ["Symmetry", String(info.symmetry || "-"), false],
    ["Fluor", String(info.fluorIntensity || "-"), false],
  );

  const locationField: [string, string, boolean] = ["Location", String(info.location || "-"), false];
  leftFields.push(locationField);

  const rightFields: [string, string, boolean][] = [
    ["Depth", String(info.proportions?.depth || "-"), false],
    ["Table", String(info.proportions?.table || "-"), false],
    ["Girdle", String(info.girdle?.description || "-"), false],
    ["Culet", String(info.culet || "-"), false],
    ["Meas", info.measurement ? (
      info.measurement.length.min === info.measurement.length.max 
        ? `${info.measurement.length.min} x ${info.measurement.width}${info.measurement.height ? ` x ${info.measurement.height}` : ""}`
        : `${info.measurement.length.min}-${info.measurement.length.max} x ${info.measurement.width}${info.measurement.height ? ` x ${info.measurement.height}` : ""}`
    ) : "-", false],
    ["BGM", String(info.milky || "-"), false],
    ["Growth Type", String(info.growthType || "-"), false],
  ]

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">

      <div className="flex items-center justify-between p-3 sm:p-4 border-b border-gray-100">
        <h3 className="font-semibold text-sm sm:text-base lg:text-lg text-black">Product Details</h3>
      </div>

      <div className="p-3 sm:p-4">
        <div className="grid grid-cols-2 divide-x divide-gray-200">

          {/* Left Column */}
          <div className="pr-2 sm:pr-3 lg:pr-5 flex flex-col gap-1.5 sm:gap-2">
            {leftFields.map(([label, value]) => (
              <div key={String(label)} className="flex gap-2 sm:gap-3">
                <span className="font-normal text-[11px] sm:text-xs lg:text-sm leading-snug text-[#8492A6] w-14 sm:w-16 lg:w-20 shrink-0">
                  {label}
                </span>
                <span className="font-medium text-[11px] sm:text-xs lg:text-sm leading-snug wrap-break-word min-w-0 flex-1 text-black">
                  {String(value)}
                </span>
              </div>
            ))}
          </div>

          {/* Right Column */}
          <div className="pl-2 sm:pl-3 lg:pl-5 flex flex-col gap-1.5 sm:gap-2">
            {rightFields.map(([label, value]) => (
              <div key={String(label)} className="flex gap-2 sm:gap-3">
                <span className="font-normal text-[11px] sm:text-xs lg:text-sm leading-snug text-[#8492A6] w-14 sm:w-16 lg:w-20 shrink-0">
                  {label}
                </span>
                <span className="font-medium text-[11px] sm:text-xs lg:text-sm leading-snug wrap-break-word min-w-0 flex-1 text-black">
                  {String(value)}
                </span>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  )
}