import { useState } from "react";
import { Trash2, X } from "lucide-react";
import reyu from "../../../../assets/diamonds/reyu.webp";

type CartItemProps = {
  item: {
    id: string;
    image: string[] | null;
    title: string;
    subtitle: string;
    price: number;
    quantity: number;
    pricePerCt: number;
  };
  onRemove: (id: string) => void;
  onQtyChange: (id: string) => void;
  onQtyDecrease: (id: string) => void;
};

function DiamondPlaceholder() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-gray-50 rounded-md gap-3 p-4">
      <img
        src={reyu}
        alt="No image"
        className="w-16 h-16 object-contain opacity-30"
      />
      <span className="text-xs text-gray-400 font-medium tracking-wide">No Image</span>
    </div>
  );
}

export default function CartItem({
  item,
  onRemove,
  onQtyChange,
  onQtyDecrease,
}: CartItemProps) {
  const [imgError, setImgError] = useState(false);
  const total = item.price * item.quantity;
  const imageSrc = item.image?.[0];

  return (
    <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 pb-6 sm:pb-8 last:border-0 last:pb-0">
      <div className="flex gap-4 sm:contents">
        {/* Image */}
        <div className="rounded-md w-24 h-24 md:w-57.25 md:h-57.25 sm:w-57.25 sm:h-57.25 shrink-0 border border-gray-200 overflow-hidden">
          {imageSrc && !imgError ? (
            <img
              src={imageSrc}
              alt={item.title}
              className="w-full h-full object-contain"
              onError={() => setImgError(true)}
            />
          ) : (
            <DiamondPlaceholder />
          )}
        </div>

        {/* Details (Mobile Top Right) */}
        <div className="flex-1 sm:hidden flex flex-col justify-center">
          <h3 className="font-semibold text-sm sm:text-xl text-gray-900 mb-1 line-clamp-2">{item.title}</h3>
          <p className="text-[11px] font-medium text-gray-400 mb-2 line-clamp-2 leading-snug">{item.subtitle}</p>
          <div className="flex items-center gap-1">
            <span className="text-lg font-bold text-black">₹{total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Details (Desktop) & Actions (Mobile Bottom) */}
      <div className="flex-1 flex flex-col justify-center sm:py-2 gap-4 sm:gap-4">
        <div className="hidden sm:block">
          <h3 className="font-medium text-xl text-gray-900 mb-1">{item.title}</h3>
          <p className="text-sm font-medium text-gray-400 mb-2">{item.subtitle}</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Quantity Selector */}
          <div className="flex items-center justify-between border border-[#70563F] rounded-full w-32.5 h-10 px-3 bg-white">
            {item.quantity === 1 ? (
              <button
                onClick={() => onRemove(item.id)}
                className="text-gray-500 hover:text-red-500 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => onQtyDecrease(item.id)}
                className="text-gray-500 hover:text-black transition-colors cursor-pointer"
              >
                -
              </button>
            )}
            <span className="text-sm font-semibold text-gray-700">{item.quantity}</span>
            <button
              onClick={() => onQtyChange(item.id)}
              className="text-gray-500 hover:text-black transition-colors cursor-pointer"
            >
              +
            </button>
          </div>

          {/* Direct Remove Button */}
          <button
            onClick={() => onRemove(item.id)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-500 border border-red-200 rounded-full hover:bg-red-50 transition-colors cursor-pointer"
            title="Remove from basket"
          >
            <X className="w-3.5 h-3.5" />
            Remove
          </button>
        </div>
      </div>

      {/* Price (Desktop) */}
      <div className="hidden sm:flex flex-col items-end py-2 justify-center">
        {/* Total Price */}
        <div className="flex flex-col items-end">
          <span className="text-[11px] font-medium text-[#A6A7A9] uppercase tracking-widest">Total Price</span>
          <span className="text-lg font-bold text-black leading-tight">₹ {total.toFixed(2)}</span>
        </div>

        {/* Divider */}
        <div className="w-full h-px bg-gray-200 my-2" />

        {/* Price Per Carat */}
        <div className="flex flex-col items-end">
          <span className="text-[10px] font-medium text-[#A6A7A9] uppercase tracking-widest">Per Carat</span>
          <span className="text-sm font-semibold text-gray-700 leading-tight">₹ {item.pricePerCt}</span>
        </div>
      </div>
    </div>
  );
}