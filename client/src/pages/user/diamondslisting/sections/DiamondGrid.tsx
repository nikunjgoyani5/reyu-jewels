import { Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import reyu from "../../../../assets/diamonds/reyu.webp";
import { getShapeImage } from "../../../../assets/shapes/shapeImages";
import { getFallbackDiamondImage } from "../../../../assets/diamonds/diamondImages";
import { toggleWishlistRequest } from "../../../../redux/wishlist/wishlistSlice";
import { addToBasketRequest } from "../../../../redux/basket/basketSlice";
import type { RootState } from "../../../../redux/store";
import PaginationBar from "./PaginationBar";
import { useState } from "react";

export default function DiamondGrid({ diamonds }: { diamonds: any[] }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const wishlistItems = useSelector((state: RootState) => state.wishlist.items);
  const toggleLoading = useSelector((state: RootState) => state.wishlist.toggleLoading);

  const handleToggle = (e: React.MouseEvent, diamondId: string) => {
    e.stopPropagation();
    if (diamondId) {
      dispatch(toggleWishlistRequest(diamondId));
    }
  };

  const handleAddToCart = (e: React.MouseEvent, diamondId: string) => {
    e.stopPropagation();
    if (diamondId) {
      dispatch(addToBasketRequest({ diamondId, quantity: 1 }));
      navigate("/user/cart");
    }
  };

  function DiamondPlaceholder() {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gray-50 rounded-md gap-2 p-4">
        <img
          src={reyu}
          alt="No image"
          className="w-12 h-12 object-contain opacity-30"
        />
        <span className="text-[10px] text-gray-400 font-medium tracking-wide">No Image</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full overflow-hidden bg-white border border-gray-200 rounded-md shadow-sm">
      <div className="flex-1 w-full xl:overflow-y-auto overflow-y-scroll overflow-x-hidden p-4 sm:p-5 text-gray-800">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 min-[2000px]:grid-cols-6 min-[3000px]:grid-cols-8 gap-4 sm:gap-5 lg:gap-6">
          {diamonds.map((diamond: any, index: number) => {
            const info = diamond.diamondInformation || {};
            const pricing = diamond.pricing || {};
            const media = diamond.media || {};

            const id = diamond.id || diamond._id;
            const isInWishlist = id ? wishlistItems.some((item: any) =>
              (item.id === id || item.diamondId === id) && !item.isRemoved
            ) : false;
            const isToggling = toggleLoading === id;

            const shapeName = diamond.shape || info.shape || "-";
            const caratValue = diamond.carat || info.carat || "-";
            const colorDisplay = diamond.color || info.color || "-";
            const clarityValue = diamond.clarity || info.clarity || "-";
            const totalPrice = diamond.totalPrice || diamond.price || pricing.totalPrice || "-";

            return (
              <div
                key={id || index}
                className="rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-300 group flex flex-col cursor-pointer bg-white"
                onClick={() => navigate(`/diamonds/${id || info.stoneId || index}`)}
              >
                {/* Image */}
                <div className="relative aspect-square overflow-hidden bg-[#E8E8EC] flex items-center justify-center">
                  {diamond.imageUrl ? (
                    <img
                      src={diamond.imageUrl}
                      alt={`${shapeName} Diamond`}
                      className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                      onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                        e.currentTarget.style.display = 'none';
                        e.currentTarget.nextElementSibling?.classList.remove('hidden');
                      }}
                    />
                  ) : null}
                  <div className={diamond.imageUrl ? "hidden absolute inset-0" : "absolute inset-0"}>
                    <DiamondPlaceholder />
                  </div>

                  {/* Wishlist Button */}
                  <button
                    disabled={isToggling}
                    className="absolute top-0 right-0 z-10 w-10 h-10 bg-white/80 backdrop-blur-sm rounded-bl-lg flex items-center justify-center hover:bg-white transition-colors cursor-pointer disabled:opacity-50 shadow-sm"
                    onClick={(e) => handleToggle(e, id)}
                  >
                    {isToggling ? (
                      <div className="w-4 h-4 border-2 border-[#70563F] border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Heart className={`w-5 h-5 ${isInWishlist ? 'fill-red-500 text-red-500' : 'text-gray-400 hover:text-red-500'}`} />
                    )}
                  </button>

                  {/* Lab Badge */}
                  <div className="absolute top-2 left-2">
                    <span className="px-2 py-0.5 bg-white/80 backdrop-blur rounded text-[10px] font-bold text-[#70563F] shadow-sm uppercase">
                      {diamond.lab || info.lab || "-"}
                    </span>
                  </div>
                </div>

                {/* Info Section */}
                <div className="p-3 sm:p-4 flex flex-col flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <img
                      src={getShapeImage(shapeName)}
                      alt={shapeName}
                      className="w-4 h-4 object-contain"
                    />
                    <h3 className="font-semibold text-gray-900 text-sm sm:text-base line-clamp-1">
                      {shapeName} {caratValue && Number(caratValue).toFixed(2)}ct {colorDisplay} {clarityValue}
                    </h3>
                  </div>

                  <p className="text-xs text-gray-500 mb-3 line-clamp-1">
                    {(diamond.cut || info.cut || "-")} • {(diamond.polish || info.polish || "-")} • {(diamond.symmetry || info.symmetry || "-")}
                  </p>

                  <div className="mt-auto flex items-center justify-between border-t border-gray-50 pt-3">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-gray-400 uppercase font-semibold">Total Price</span>
                      <span className="font-bold text-[#70563F] text-base sm:text-lg">
                        ₹{typeof totalPrice === 'number' ? totalPrice.toLocaleString() : totalPrice}
                      </span>
                    </div>
                    <button
                      onClick={(e) => handleAddToCart(e, id)}
                      className="p-2 transition-all active:scale-95 text-[#70563F] hover:bg-gray-50 rounded-full cursor-pointer"
                      title="Add to Cart"
                    >
                      <i className="fa-solid fa-cart-plus text-lg"></i>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <PaginationBar />
    </div>
  );
}
