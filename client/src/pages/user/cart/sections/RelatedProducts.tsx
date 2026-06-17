import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Heart, Info } from "lucide-react";
import { toggleWishlistRequest } from "../../../../redux/wishlist/wishlistSlice";
import { type RootState } from "../../../../redux/store";
import reyu from "../../../../assets/diamonds/reyu.webp";

type Product = {
    id: string;
    image: string;
    isWishlisted?: boolean;
    title: string;
    subtitle: string;
    price: number;
};

type Props = {
    products: Product[];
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

function ProductCard({ product }: { product: Product }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [imgError, setImgError] = useState(false);
    const toggleLoading = useSelector((state: RootState) => state.wishlist.toggleLoading);
    const id = product.id;
    const isInWishlist = !!product.isWishlisted;
    const isToggling = toggleLoading === id;

    const handleToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (id && !id.startsWith('rec-')) {
            dispatch(toggleWishlistRequest(id));
        }
    };

    return (
        <div
            onClick={() => navigate(`/diamonds/${id}`)}
            className="bg-white rounded-md border border-[#A4A4A4] overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
        >
            {/* Image Container */}
            <div className="relative h-55 w-full overflow-hidden rounded-t-lg">
                <button
                    disabled={isToggling}
                    onClick={handleToggle}
                    className="absolute top-0 right-0 z-10 w-[44.25px] h-11.25 bg-white rounded-tl-[7.5px] rounded-br-[7.5px] flex items-center justify-center hover:bg-white transition-colors disabled:opacity-50 cursor-pointer"
                >
                    {isToggling ? (
                        <div className="w-3 h-3 border border-[#70563F] border-t-transparent rounded-full animate-spin" />
                    ) : (
                        <Heart className={`w-4 h-4 ${isInWishlist ? 'fill-red-500 text-red-500' : 'text-[#70563F]'}`} />
                    )}
                </button>

                {product.image && !imgError ? (
                    <img
                        src={product.image}
                        alt={product.title}
                        className="w-full h-full object-cover"
                        onError={() => setImgError(true)}
                    />
                ) : (
                    <DiamondPlaceholder />
                )}
            </div>

            {/* Details */}
            <div className="p-4">
                <h3 className="font-medium text-sm text-gray-900 line-clamp-2 leading-snug mb-1">
                    {product.title}
                </h3>
                <p className="text-[11px] font-medium text-gray-400 mb-2">
                    {product.subtitle}
                </p>
                <div className="mt-2">
                    <div className="font-semibold text-md text-black">
                        ₹ {typeof product.price === 'number' ? product.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : product.price}
                    </div>
                    <div className="font-normal text-[16px] leading-[100%] text-[#A6A7A9]">Total Price</div>
                </div>
            </div>
        </div>
    );
}

export default function RelatedProducts({ products }: Props) {
    return (
        <div className="p-6 rounded-lg w-full overflow-scroll">
            <div className="mb-4">
                <h2 className="font-medium text-gray-900 mb-1">Products related to items in your cart</h2>
                <div className="inline-flex items-center gap-1 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                    Sponsored <Info className="w-3 h-3 text-gray-400" />
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>
        </div>
    );
}