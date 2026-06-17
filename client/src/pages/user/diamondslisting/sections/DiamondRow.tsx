import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Heart } from "lucide-react";
import { getShapeImage } from "../../../../assets/shapes/shapeImages";
import { getFallbackDiamondImage } from "../../../../assets/diamonds/diamondImages";
import reyu from "../../../../assets/diamonds/reyu.webp";
import { toggleWishlistRequest } from "../../../../redux/wishlist/wishlistSlice";
import { addToBasketRequest } from "../../../../redux/basket/basketSlice";
import type { RootState } from "../../../../redux/store";
import { useState } from "react";

export default function DiamondRow({
  diamond,
}: {
  diamond: any;
}) {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const wishlistItems = useSelector((state: RootState) => state.wishlist.items);
  const toggleLoading = useSelector((state: RootState) => state.wishlist.toggleLoading);

  if (!diamond) return null;

  // Use normalized fields from the root where possible
  const id = diamond.id || diamond._id;
  const info = diamond.diamondInformation || {};
  const pricing = diamond.pricing || {};
  const media = diamond.media || {};

  const isInWishlist = id ? wishlistItems.some((item: any) =>
    (item.id === id || item.diamondId === id) && !item.isRemoved
  ) : false;
  const isToggling = toggleLoading === id;

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (id) {
      dispatch(toggleWishlistRequest(id));
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (id) {
      dispatch(addToBasketRequest({ diamondId: id, quantity: 1 }));
      navigate("/user/cart");
    }
  };

  const shapeName = diamond.shape || info.shape || "-";
  const shapeImg = getShapeImage(shapeName);

  // Use the calculated normalized color
  const colorDisplay = diamond.color || info.color || "-";
  const colorType = diamond.colorType || info.colorType || "-";

  const [imgError, setImgError] = useState(false);
  const diamondImg = (Array.isArray(media.images) ? (typeof media.images[0] === 'string' ? media.images[0] : media.images[0]?.url) : null) || diamond.imageUrl;

  return (
    <tr
      className="border-b transition-colors hover:bg-[#FDF8F6] text-[11px] sm:text-[13px] text-gray-800 whitespace-nowrap group cursor-pointer"
      onClick={() => navigate(`/diamonds/${id || info.stoneId || ""}`)}
    >
      <td className="p-2 px-3 text-center">
        <button
          disabled={isToggling}
          onClick={handleToggle}
          className="hover:scale-110 transition-transform disabled:opacity-50 cursor-pointer"
        >
          {isToggling ? (
            <div className="w-3 h-3 border border-[#70563F] border-t-transparent rounded-full animate-spin mx-auto" />
          ) : (
            <Heart size={14} className={`${isInWishlist ? 'fill-red-500 text-red-500' : 'text-gray-400 group-hover:text-gray-600'}`} />
          )}
        </button>
      </td>
      <td className="p-1 px-3">
        <div className="w-8 h-8 rounded border overflow-hidden bg-gray-50 flex items-center justify-center">
          {diamondImg && !imgError ? (
            <img
              src={diamondImg}
              alt="Diamond"
              className="w-full h-full object-contain"
              onError={() => setImgError(true)}
            />
          ) : (
            <img src={reyu} alt="No image" className="w-full h-full object-contain opacity-30 p-1" />
          )}
        </div>
      </td>
      <td className="p-2 px-3">{diamond.supplier || "-"}</td>
      <td className="p-2 px-3">{info.location || "-"}</td>
      <td className="p-2 px-3">{diamond.lab || info.lab || "-"}</td>
      <td className="p-2 px-3">
        <div className="flex items-center gap-2">
          {shapeName !== "-" && (
            <img src={shapeImg} alt={shapeName} className="w-4 h-4 object-contain" />
          )}
          <span>{shapeName}</span>
        </div>
      </td>
      <td className="p-2 px-3">{diamond.carat || info.carat || "-"}</td>
      <td className="p-2 px-3">
        <div className="flex flex-col">
          <span>{colorDisplay}</span>
          {colorType !== "-" && colorType !== "White" && (
            <span className="text-[9px] text-gray-400 font-semibold uppercase">{colorType}</span>
          )}
        </div>
      </td>
      <td className="p-2 px-3">{diamond.clarity || info.clarity || "-"}</td>
      <td className="p-2 px-3">{diamond.cut || info.cut || "-"}</td>
      <td className="p-2 px-3">{diamond.polish || info.polish || "-"}</td>
      <td className="p-2 px-3">{diamond.symmetry || info.symmetry || "-"}</td>
      <td className="p-2 px-3">{info.fluorIntensity || "-"}</td>
      <td className="p-2 px-3">{diamond.discount ?? "-"}%</td>
      <td className="p-2 px-3">₹{diamond.pricePerCt || "-"}</td>
      <td className="p-2 px-3 font-medium">₹{typeof diamond.price === 'number' ? diamond.price.toLocaleString() : diamond.price || "-"}</td>
      <td className="p-2 px-3">{info.proportions?.depth || "-"}%</td>
      <td className="p-2 px-3">{info.proportions?.table || "-"}%</td>
      <td className="p-2 px-3">
        {info.measurement ? (
          info.measurement.length.min === info.measurement.length.max
            ? `${info.measurement.length.min} x ${info.measurement.width}${info.measurement.height ? ` x ${info.measurement.height}` : ""}`
            : `${info.measurement.length.min}-${info.measurement.length.max} x ${info.measurement.width}${info.measurement.height ? ` x ${info.measurement.height}` : ""}`
        ) : "-"}
      </td>
      <td className="p-2 px-3">{info.ratio || "-"}</td>
      <td className="p-2 px-3">{diamond.stoneId || info.stoneId || "-"}</td>
    </tr>
  );
}