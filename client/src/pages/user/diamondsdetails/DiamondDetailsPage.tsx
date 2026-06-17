import DiamondGallery from "./sections/DiamondGallery";
import DiamondHeader from "./sections/DiamondHeader";
import ProductDetails from "./sections/ProductDetails";
import Description from "./sections/Description";
import SupplierInfo from "./sections/SupplierInfo";
import CertificateInfo from "./sections/CertificateInfo";
import { ArrowLeft, ShoppingCart } from "lucide-react";
import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchDiamondDetailsRequest, resetDiamondDetails } from "../../../redux/diamondsdetails/diamondDetailsSlice";
import { fetchWishlistRequest } from "../../../redux/wishlist/wishlistSlice";
import { addToBasketRequest } from "../../../redux/basket/basketSlice";
import type { RootState } from "../../../redux/store";
import { checkIsAdmin } from "../../../utils/constants/authUtils";

export default function DiamondDetailsPage() {
  const { diamondId } = useParams<{ diamondId: string }>()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const { diamond, loading, error } = useSelector((state: RootState) => state.diamondDetails)
  const { token, user } = useSelector((state: RootState) => state.auth);
  const isAdmin = checkIsAdmin(user?.role);

  useEffect(() => {
    if (diamondId) {
      dispatch(fetchDiamondDetailsRequest(diamondId))

      // Only fetch wishlist if user is logged in
      if (token && user) {
        dispatch(fetchWishlistRequest())
      }
    }
    return () => {
      dispatch(resetDiamondDetails())
      document.title = "reyu-jewels";
    }
  }, [diamondId, dispatch, token, user])

  // Handle Dynamic Meta Tags and Title
  useEffect(() => {
    if (diamond?.shareMetadata) {
      const { title, description, image } = diamond.shareMetadata;

      // Update Title
      if (title) document.title = title;

      // Helper for Open Graph tags
      const updateMetaProperty = (property: string, content: string) => {
        if (!content) return;
        let element = document.querySelector(`meta[property="${property}"]`);
        if (!element) {
          element = document.createElement('meta');
          element.setAttribute('property', property);
          document.head.appendChild(element);
        }
        element.setAttribute('content', content);
      };

      // Helper for Meta Name tags (Twitter)
      const updateMetaName = (name: string, content: string) => {
        if (!content) return;
        let element = document.querySelector(`meta[name="${name}"]`);
        if (!element) {
          element = document.createElement('meta');
          element.setAttribute('name', name);
          document.head.appendChild(element);
        }
        element.setAttribute('name', name);
        element.setAttribute('content', content);
      };

      // Update OG Tags
      updateMetaProperty('og:title', title);
      updateMetaProperty('og:description', description);
      updateMetaProperty('og:image', image);
      updateMetaProperty('og:url', window.location.href);
      updateMetaProperty('og:type', 'website');

      // Update Twitter Tags
      updateMetaName('twitter:card', 'summary_large_image');
      updateMetaName('twitter:title', title);
      updateMetaName('twitter:description', description);
      updateMetaName('twitter:image', image);
      updateMetaName('twitter:url', window.location.href);
    }
  }, [diamond]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF9F8]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7B5E3B]"></div>
      </div>
    )
  }

  if (error || !diamond) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAF9F8] gap-4">
        <p className="text-red-500 font-medium">{error || "Diamond not found"}</p>
        <button onClick={() => navigate(-1)} className="text-[#70563F] underline cursor-pointer">Go Back</button>
      </div>
    )
  }

  return (
    <div className="bg-[#FAF9F8] min-h-screen">
      <div className="max-w-7xl mx-auto p-3 sm:p-4 md:p-6 flex flex-col gap-4 md:gap-6 w-full overflow-x-hidden">

        {/* Go Back */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-[#70563F] font-medium text-sm w-fit cursor-pointer"
        >
          <ArrowLeft size={16} /> Go Back
        </button>

        {/* Main layout */}
        <div className="flex flex-col lg:flex-row gap-5 lg:gap-6 xl:gap-8 lg:items-start">

          {/* Left — Gallery */}
          <div className="w-full lg:w-[52%] xl:w-[55%] shrink-0">
            <DiamondGallery media={diamond.media} diamondId={diamondId} diamond={diamond} />
          </div>

          {/* Right — Info */}
          <div className="w-full lg:w-[48%] xl:w-[45%] flex flex-col gap-4 sm:gap-5 min-w-0">
            <DiamondHeader diamond={diamond} />
            <ProductDetails diamond={diamond} />
            {diamond.comments && diamond.comments !== "-" && (
              <Description comments={diamond.comments} />
            )}
            <CertificateInfo
              certificateNumber={diamond.diamondInformation?.certificateNumber}
              certificateUrl={diamond.media?.certificateUrl}
            />
            <SupplierInfo diamond={diamond} />

            {/* Cart button */}
            {!isAdmin && (
              <div className="flex items-center justify-end mt-1">
                <button
                  onClick={() => {
                    if (diamondId) {
                      dispatch(addToBasketRequest({ diamondId, quantity: 1 }));
                      navigate('/user/cart');
                    }
                  }}
                  className="px-5 py-2 bg-[#70563F] text-white font-medium hover:bg-[#5c4d3c] flex items-center gap-2 text-sm rounded cursor-pointer"
                >
                  <ShoppingCart size={16} /> Cart
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}