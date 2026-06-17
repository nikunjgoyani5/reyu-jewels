import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import CartItem from "./sections/CartItem";
import CartSummaryBar from "./sections/CartSummaryBar";
import RelatedProducts from "./sections/RelatedProducts";
import { ArrowLeft, Trash2 } from "lucide-react";
import Navbar from "../../../components/layout/Navbar";
import { type RootState } from "../../../redux/store";
import {
    fetchBasketRequest,
    removeFromBasketRequest,
    clearBasketRequest,
    fetchRecommendationsRequest,
    addToBasketRequest,
    updateItemQuantityLocal,
    decreaseItemQuantityLocal,
} from "../../../redux/basket/basketSlice";
import { placeInquiryRequest, resetPlaceInquiry } from "../../../redux/inquiry/inquirySlice";
import { fetchWishlistRequest } from "../../../redux/wishlist/wishlistSlice";

export default function CartPage() {
    const dispatch = useDispatch();
    const {
        items,
        totalPrice,
        loading,
        recommendations,
        recommendationsLoading,
        clearLoading,
    } = useSelector((state: RootState) => state.basket);

    const { placeLoading, placeSuccess } = useSelector((state: RootState) => state.inquiry);
    const navigate = useNavigate();

    // Fetch basket and recommendations on mount
    useEffect(() => {
        dispatch(fetchBasketRequest());
        dispatch(fetchRecommendationsRequest());
        dispatch(fetchWishlistRequest());

        // Reset place inquiry status on unmount
        return () => {
            dispatch(resetPlaceInquiry());
        };
    }, [dispatch]);

    // Handle navigation after successful inquiry placement
    useEffect(() => {
        if (placeSuccess) {
            navigate("/user/dashboard");
            dispatch(resetPlaceInquiry());
        }
    }, [placeSuccess, navigate, dispatch]);

    // Map basket items to the format CartItem expects
    const cartItems = items.map((item) => ({
        id: item.diamondId,
        image: [item.image],
        pricePerCt: item.pricePerCt || 0,
        title: [
            item.shape,
            item.carat && `${item.carat}ct`,
            item.whiteColor || item?.fancyPrimaryColor,
            item.clarity,
        ]
            .filter(Boolean)
            .join(" "),
        subtitle: [
            item.shape && `Shape: ${item.shape}`,
            item.carat && `Carat: ${item.carat}ct`,
            (item.whiteColor || item?.fancyPrimaryColor) &&
            `Color: ${item.whiteColor || item?.fancyPrimaryColor}`,
            item.clarity && `Clarity: ${item.clarity}`,
            item.cut && `Cut: ${item.cut}`,
            item.lab && `Lab: ${item.lab}`,
        ]
            .filter(Boolean)
            .join(" , "), price: item.priceSnapshot.totalPrice,
        pricePerCarat: item.priceSnapshot.pricePerCarat,
        quantity: item.quantity,
        carat: item.carat,
    }));

    // Map recommendations to RelatedProducts format
    const relatedProducts = (recommendations || []).map((rec: any, index: number) => ({
        id: rec.diamondId || rec._id || `rec-${index}`,
        image: rec.image || rec.images?.[0] || "",
        isWishlisted: !!rec.isWishlisted,
        title: [
            rec.shape,
            rec.carat ? `${rec.carat}ct` : "",
            rec.whiteColor || rec?.fancyPrimaryColor,
            rec.clarity
        ].filter(Boolean).join(" "),
        subtitle: `Shape: ${rec.shape || "-"} , Carat: ${rec.carat || "-"}ct , Color: ${rec.whiteColor || rec?.fancyPrimaryColor || "-"} , Clarity: ${rec.clarity || "-"}`,
        price: rec.totalPrice || rec.priceSnapshot?.totalPrice || 0,
    }));

    const removeItem = (diamondId: string) => {
        dispatch(removeFromBasketRequest(diamondId));
    };

    const updateQty = (diamondId: string) => {
        dispatch(updateItemQuantityLocal({ diamondId, perform: "increase" }));
    };

    const decreaseQty = (diamondId: string) => {
        dispatch(decreaseItemQuantityLocal({ diamondId }));
    };

    const handleClearBasket = () => {
        if (items.length === 0) return;
        dispatch(clearBasketRequest());
    };

    const handlePlaceInquiry = () => {
        if (items.length === 0) return;
        dispatch(placeInquiryRequest({ message: "" }));
    };

    const subtotal = totalPrice;

    const totalCt = items.reduce((acc, item) => acc + (item.carat * item.quantity), 0);

    const avgPricePerCt = totalCt > 0 ? (subtotal / totalCt).toFixed(0) : 0;
    const avgTotal = items.length > 0 ? (subtotal / items.length).toFixed(0) : 0;

    return (
        <div className="min-h-screen bg-white pb-24 font-inter relative">
            <Navbar userRole={"USER"} />
            {/* Top Statistics Bar */}
            <div className="bg-[#EDEDF2] py-3 px-4 sm:px-6 shadow-sm relative z-10 w-full overflow-x-auto hide-scrollbar">
                <div className="flex flex-row items-center justify-between gap-x-6 min-w-max mx-auto max-w-350">
                    <div className="flex flex-row items-baseline gap-1.5"><span className="font-medium text-black text-sm sm:text-base">{items.length}</span> <span className="whitespace-nowrap text-[11px] sm:text-xs text-[#70563F] font-medium"># of Pieces</span></div>
                    <div className="flex flex-row items-baseline gap-1.5"><span className="font-medium text-black text-sm sm:text-base">{totalCt.toFixed(2)}</span> <span className="whitespace-nowrap text-[11px] sm:text-xs text-[#70563F] font-medium">Total Ct</span></div>
                    <div className="flex flex-row items-baseline gap-1.5"><span className="font-medium text-black text-sm sm:text-base">₹{avgPricePerCt}</span> <span className="whitespace-nowrap text-[11px] sm:text-xs text-[#70563F] font-medium">P/ct</span></div>
                    <div className="flex flex-row items-baseline gap-1.5"><span className="font-medium text-black text-sm sm:text-base">₹{subtotal.toFixed(2)}</span> <span className="whitespace-nowrap text-[11px] sm:text-xs text-[#70563F] font-medium">Total Price</span></div>
                    <div className="flex flex-row items-baseline gap-1.5"><span className="font-medium text-black text-sm sm:text-base">₹{avgTotal}</span> <span className="whitespace-nowrap text-[11px] sm:text-xs text-[#70563F] font-medium">Avg Total</span></div>
                </div>
            </div>

            <div className="max-w-350 mx-auto px-4 sm:px-6 py-4">
                {/* Header Section */}
                <div className="flex flex-col mb-6">
                    <button
                        onClick={() => window.history.back()}
                        className="flex items-center text-[#70563F] hover:text-black font-semibold text-sm mb-4 w-fit transition-colors cursor-pointer"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" /> Go Back
                    </button>

                    <div className="flex justify-between items-center w-full">
                        <h1 className="text-2xl font-medium text-gray-900">Diamonds Cart</h1>

                        {/* Clear All Button */}
                        {items.length > 0 && (
                            <button
                                onClick={handleClearBasket}
                                disabled={clearLoading}
                                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-500 border border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            >
                                <Trash2 className="w-4 h-4" />
                                {clearLoading ? "Clearing..." : "Clear All"}
                            </button>
                        )}
                    </div>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="flex items-center justify-center py-20">
                        <span className="w-8 h-8 rounded-full border-4 border-slate-200 border-t-[#70563F] animate-spin" />
                    </div>
                )}

                {/* Empty State */}
                {!loading && items.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <svg className="w-16 h-16 text-slate-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                        </svg>
                        <p className="text-lg font-medium text-slate-600 mb-1">Your basket is empty</p>
                        <p className="text-sm text-slate-400 mb-6">Browse diamonds and add them to your inquiry basket.</p>
                        <button
                            onClick={() => navigate("/diamonds/listing")}
                            className="px-8 py-3 bg-[#70563F] text-white rounded-xl font-bold text-sm hover:bg-[#5a4532] transition-colors shadow-md shadow-[#70563F]/20 active:scale-95 cursor-pointer"
                        >
                            Continue Shopping
                        </button>
                    </div>
                )}


                <div className="">


                    {/* Content Layout */}
                    {!loading && items.length > 0 && (
                        <div className="flex flex-col lg:flex-row gap-8">
                            {/* LEFT - CART ITEMS (scrollable) */}
                            <div className="flex-1 p-6 rounded-lg shadow-sm border border-white flex flex-col gap-8 overflow-y-auto max-h-[calc(100vh)]">
                                {cartItems.map((item) => (
                                    <CartItem
                                        key={item.id}
                                        item={item}
                                        onRemove={removeItem}
                                        onQtyChange={updateQty}
                                        onQtyDecrease={decreaseQty}
                                    />
                                ))}
                            </div>

                            {/* RIGHT - RELATED PRODUCTS (sticky, scrollable internally) */}
                            <div className="w-full lg:w-[320px] shrink-0 lg:sticky lg:top-4 lg:self-start lg:max-h-[calc(100vh-200px)] overflow-y-auto">
                                {recommendationsLoading ? (
                                    <div className="flex items-center justify-center py-10">
                                        <span className="w-6 h-6 rounded-full border-3 border-slate-200 border-t-[#70563F] animate-spin" />
                                    </div>
                                ) : relatedProducts.length > 0 ? (
                                    <RelatedProducts products={relatedProducts} />
                                ) : null}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Sticky Bottom Bar */}
            {items.length > 0 && (
                <CartSummaryBar
                    subtotal={subtotal}
                    itemsCount={items.length}
                    onPlaceInquiry={handlePlaceInquiry}
                    isPlacing={placeLoading}
                />
            )}
        </div>
    );
}