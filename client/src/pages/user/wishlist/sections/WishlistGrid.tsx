import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Heart } from "lucide-react";
import reyu from "../../../../assets/diamonds/reyu.webp";
import { toggleWishlistRequest } from "../../../../redux/wishlist/wishlistSlice";
import { addToBasketRequest } from "../../../../redux/basket/basketSlice";
import type { RootState } from "../../../../redux/store";
import toast from "react-hot-toast";

interface WishlistGridProps {
    diamonds: any[];
}

export default function WishlistGrid({ diamonds }: WishlistGridProps) {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { toggleLoading } = useSelector((state: RootState) => state.wishlist);
    const { addLoading } = useSelector((state: RootState) => state.basket);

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


    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 lg:gap-6 p-3 sm:p-4">
            {diamonds.map((diamond, idx) => {
                const isToggling = toggleLoading === diamond.id;
                const isAddingToBasket = !!addLoading;
                const displayImage = diamond.imageUrl || reyu;

                return (
                    <div
                        key={diamond.id || `grid-item-${idx}`}
                        onClick={() => navigate(`/diamonds/${diamond.id}`)}
                        className="rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-300 group flex flex-col cursor-pointer bg-white"
                    >
                        {/* Image */}
                        <div className="relative aspect-square overflow-hidden bg-gray-50">
                            <img
                                src={displayImage}
                                alt={diamond.name || "Diamond"}
                                className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                                onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                                    e.currentTarget.src = reyu;
                                }}
                            />

                            {/* Wishlist Button */}
                            <button
                                disabled={isToggling}
                                onClick={(e) => handleToggle(e, diamond.id)}
                                className="absolute top-0 right-0 z-10 w-10 h-10 bg-white/80 backdrop-blur-sm rounded-bl-lg flex items-center justify-center hover:bg-white transition-colors disabled:opacity-50 cursor-pointer"
                            >
                                {isToggling ? (
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-500"></div>
                                ) : (
                                    <Heart className="w-5 h-5 fill-red-500 text-red-500" />
                                )}
                            </button>
                        </div>

                        {/* Info */}
                        <div className="p-3 sm:p-4 flex flex-col flex-1">
                            <h3 className="font-bold text-gray-900 text-sm sm:text-base mb-0.5 line-clamp-1">
                                {diamond.name || "Diamond"}
                            </h3>

                            <div className="flex items-center gap-1.5 mb-2">
                                <span className="text-[10px] sm:text-xs text-gray-400 font-mono">
                                    {diamond.stoneId || "N/A"}
                                </span>
                                <span className="text-gray-200">|</span>
                                <span className="text-[10px] sm:text-xs text-gray-500">
                                    {diamond.certificateNumber || "No Cert"}
                                </span>
                            </div>

                            <p className="text-xs text-gray-500 mb-1 line-clamp-1">
                                {diamond.shape} • {diamond.carat}ct • {diamond.color} • {diamond.clarity} • {diamond.cut}
                            </p>


                            {/* Removed colorType as per 'only' requirement */}

                            {/* Price */}
                            <div className="mt-auto flex items-center justify-between border-t border-gray-50 pt-3">
                                <div className="flex flex-col">
                                    <span className="text-[8px] sm:text-[10px] text-gray-400 uppercase font-semibold">Total Price</span>
                                    <span className="font-bold text-[#70563F] text-base sm:text-lg">
                                        ₹{(() => {
                                            const val = diamond.totalPrice ?? diamond.price;
                                            return typeof val === 'number'
                                                ? val.toLocaleString(undefined, { minimumFractionDigits: 2 })
                                                : (val || "0.00");
                                        })()}
                                    </span>
                                </div>
                                <button
                                    disabled={isAddingToBasket}
                                    onClick={(e) => handleAddToCart(e, diamond.id)}
                                    className="p-2 transition-all active:scale-90 disabled:opacity-50 text-[#70563F] cursor-pointer"
                                    title="Add to Cart"
                                >
                                    {isAddingToBasket ? (
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#70563F]"></div>
                                    ) : (
                                        <i className="fa-solid fa-cart-plus text-lg sm:text-xl"></i>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}