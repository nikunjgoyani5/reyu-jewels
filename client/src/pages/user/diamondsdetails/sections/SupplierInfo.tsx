import type { Diamond } from "../../../../types/diamond.types"

interface Props {
  diamond: Diamond
}

export default function SupplierInfo({ diamond }: Props) {
  // Add robust data guards
  const supplier = diamond?.supplierInformation || {
    companyName: "-",
    email: "-",
    contactNo: "-",
    businessType: "-",
    country: "-"
  };

  const fields = [
    ["Company", supplier.companyName || "-", false],
    ["Email", supplier.email || "-", false],
    ["Contact", supplier.contactNo || "-", false],
    ["Business", supplier.businessType || "-", false],
    ["Country", supplier.country || "-", false],
  ]

  return (
    <div className="flex flex-col gap-2 min-w-0">

      <h3 className="font-normal text-base leading-none tracking-normal text-[#6B7E8F]">Supplier</h3>
      <h2 className="text-lg sm:text-2xl font-semibold text-black px-1 mb-1 whitespace-nowrap overflow-hidden text-ellipsis">
        {supplier.companyName || "-"}
      </h2>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">

        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h3 className="font-medium text-base sm:text-lg text-black">Supplier Info</h3>
        </div>

        <div className="p-3 sm:p-4 lg:p-5">
          <div className="flex flex-col gap-0">
            {fields.map(([label, value, upper]) => (
              <div
                key={String(label)}
                className="grid grid-cols-[70px_1fr] sm:grid-cols-[80px_1fr] gap-x-2 items-start py-1 sm:py-1.5"
              >
               <span className="font-normal text-base leading-none tracking-normal text-[#6B7E8F]">
  {label}
</span>
                <span className={`text-black text-xs sm:text-sm font-medium wrap-break-word leading-snug ${upper ? "uppercase" : ""}`}>
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}