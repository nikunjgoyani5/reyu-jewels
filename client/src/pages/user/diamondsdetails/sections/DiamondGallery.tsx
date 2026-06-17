import { useState, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import type { MediaItem } from "../../../../types/diamond.types";
import reyu from "../../../../assets/diamonds/reyu.webp";
import { toggleWishlistRequest } from "../../../../redux/wishlist/wishlistSlice";
import type { RootState } from "../../../../redux/store";
import { checkIsAdmin } from "../../../../utils/constants/authUtils";
import { shareDiamondApi } from "../../../../services/diamondfilter.api";
import { copyToClipboard } from "../../../../utils/clipboard";
import { getDiamondShareMetadata } from "../../../../utils/constants/shareMetadata";
import { Maximize, Share2, Heart } from "lucide-react";

export default function DiamondGallery({
  media,
  diamondId,
  diamond
}: {
  media?: { images: (string | MediaItem)[]; video?: string; certificateUrl?: string } | MediaItem[],
  diamondId?: string,
  diamond?: any
}) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isMaximized, setIsMaximized] = useState(false)
  const dispatch = useDispatch()

  const wishlistItems = useSelector((state: RootState) => state.wishlist.items)
  const toggleLoading = useSelector((state: RootState) => state.wishlist.toggleLoading)
  const { user } = useSelector((state: RootState) => state.auth);
  const isAdmin = checkIsAdmin(user?.role);

  const isInWishlist = diamondId ? wishlistItems.some((item: any) =>
    (item.id === diamondId || item.diamondId === diamondId) && !item.isRemoved
  ) : false;

  // Normalize media items to MediaItem[]
  const mediaItems: MediaItem[] = [];

  if (Array.isArray(media)) {
    mediaItems.push(...media);
  } else if (media) {
    // 1. Static Image (First priority)
    if (diamond?.imageUrl) {
      mediaItems.push({ type: 'image', url: diamond.imageUrl });
    }

    // 2. Video Content
    if (media.video) {
      mediaItems.push({ type: 'video', url: media.video });
    }

    // 3. Other Images (Avoiding duplicates)
    if (Array.isArray(media.images)) {
      media.images.forEach(item => {
        const url = typeof item === 'string' ? item : item.url;
        if (url !== diamond?.imageUrl) {
          if (typeof item === 'string') {
            mediaItems.push({ type: 'image', url: item });
          } else {
            mediaItems.push(item);
          }
        }
      });
    }
  }

  // Handle Share
  const handleShare = async () => {
    try {
      if (!diamondId) return;

      // 1. Explicitly trigger the backend share API (hits: /api/diamonds/share/:id)
      await shareDiamondApi(diamondId);

      // 2. Generate the Share Metadata (Title & Description)
      const { title, description } = getDiamondShareMetadata(diamond);

      // 3. Generate the Share URL
      // Sharing the API URL ensures that social media crawlers (WhatsApp, Facebook)
      // see your rich Meta Tags (Image, Title, Description).
      const shareUrl = `${window.location.origin}/api/diamonds/share/${diamondId}`;

      // 4. Use Web Share API if available (especially on mobile)
      if (navigator.share) {
        await navigator.share({
          title: title || "Diamond Details",
          text: description || "Check out this diamond!",
          url: shareUrl
        });
      } else {
        // Fallback: Copy to clipboard
        await copyToClipboard(shareUrl);
        toast.success("Share link copied to clipboard!");
      }
    } catch (err) {
      console.error("Share failed:", err);
      // Fallback: Copy the API URL if something went wrong
      const fallbackUrl = `${window.location.origin}/api/diamonds/share/${diamondId}`;
      await copyToClipboard(fallbackUrl);
      toast.success("Link copied to clipboard!");
    }
  }

  // Handle Wishlist Toggle
  const handleWishlistToggle = async () => {
    if (diamondId) {
      try {
        await dispatch(toggleWishlistRequest(diamondId));
      } catch (err) {
        toast.error("Failed to update wishlist");
      }
    }
  };

  // Helper to check if URL is a direct video or iframe/360 view
  const isDirectVideo = (url: string) => url.match(/\.(mp4|webm|ogg|m4v)$/i);

  const currentMedia = mediaItems?.[activeIndex]

  // Close on Escape key
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape") setIsMaximized(false)
  }, [])

  useEffect(() => {
    if (isMaximized) {
      document.addEventListener("keydown", handleKeyDown)
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = ""
    }
  }, [isMaximized, handleKeyDown])

  const hasMedia = mediaItems && mediaItems.length > 0;

  return (
    <>
      <div className="flex flex-col lg:flex-row gap-3 w-full">

        {/* Thumbnails */}
        {hasMedia && (
          <div className="flex lg:flex-col gap-2 sm:gap-3 overflow-x-auto lg:overflow-y-auto lg:overflow-x-hidden pb-1 lg:pb-0 shrink-0 lg:max-h-105 xl:max-h-135 [&::-webkit-scrollbar]:hidden">
            {mediaItems.map((item, idx) => (
              <div
                key={idx}
                onClick={() => setActiveIndex(idx)}
                className={`
                  w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 xl:w-17.5 xl:h-17.5
                  bg-[#f4f4f4] rounded-lg overflow-hidden cursor-pointer shrink-0 transition-all
                  ${idx === activeIndex ? "ring-2 ring-[#705e49]" : "hover:ring-2 hover:ring-gray-300"}
                `}
              >
                {item.type === "video" ? (
                  isDirectVideo(item.url) ? (
                    <video
                      src={item.url}
                      className="w-full h-full object-cover"
                      muted
                      playsInline
                      autoPlay
                      loop
                    />
                  ) : (
                    <div className="w-full h-full relative overflow-hidden pointer-events-none">
                      <iframe
                        src={item.url}
                        className="w-full h-full border-0 absolute top-0 left-0"
                        title="video thumbnail"
                      />
                    </div>
                  )
                ) : (
                  <img src={item.url} alt={`thumbnail-${idx}`} className="w-full h-full object-cover" />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Main viewer */}
        <div className="w-full lg:flex-1 aspect-square rounded-[19px] bg-[#9599A2] relative overflow-hidden flex items-center justify-center">
          {!hasMedia ? (
            <div className="flex flex-col items-center justify-center text-white/70 text-sm gap-2">
              <i className="fa-solid fa-image fa-3x mb-2 opacity-50"></i>
              <span>No Media Available</span>
            </div>
          ) : currentMedia?.type === "video" ? (
            isDirectVideo(currentMedia.url) ? (
              <video
                src={currentMedia.url}
                className="w-full h-full object-contain"
                controls autoPlay muted loop playsInline
              />
            ) : (
              <iframe
                src={currentMedia.url}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            )
          ) : (
            <img
              src={currentMedia?.url}
              alt="diamond main"
              className="w-full h-full object-contain p-3 sm:p-5 lg:p-8"
              onError={(e) => {
                e.currentTarget.src = reyu;
              }}
            />
          )}

          {/* Action buttons - ALWAYS SHOW THESE */}
          <div className="absolute bottom-3 right-3 flex items-center gap-2 sm:gap-3 z-10">
            <button
              onClick={() => setIsMaximized(true)}
              className="flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 md:w-12 md:h-12 rounded-full p-2 backdrop-blur-sm border transition-all duration-300 shadow-sm cursor-pointer"
            >
              <Maximize size={22} className="text-black" />
            </button>

            <button
              onClick={handleShare}
              className="flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 md:w-12 md:h-12 rounded-full p-2 backdrop-blur-sm border transition-all duration-300 shadow-sm cursor-pointer"
            >
              <Share2 size={22} className="text-black ml-0.5" />
            </button>

            {!isAdmin && (
              <button
                onClick={handleWishlistToggle}
                disabled={toggleLoading === diamondId}
                className={`flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 md:w-12 md:h-12 rounded-full p-2 backdrop-blur-sm border transition-all duration-300 shadow-sm ${isInWishlist
                  ? 'shadow-red-500/10 cursor-pointer'
                  : 'backdrop-blur-sm cursor-pointer'
                  }`}
              >
                {toggleLoading === diamondId ? (
                  <div className="w-5 h-5 border-2 border-[#8B0000] border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Heart
                    size={22}
                    fill={isInWishlist ? "#FF0000" : "none"}
                    stroke={isInWishlist ? "#8B0000" : "black"}
                    strokeWidth={2.2}
                    className="transition-all duration-300"
                  />
                )}
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Maximize Modal / Lightbox */}
      {isMaximized && hasMedia && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsMaximized(false)
          }}
        >
          {/* Prev button */}
          {mediaItems.length > 1 && (
            <button
              onClick={() => setActiveIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length)}
              className="absolute left-3 sm:left-6 z-10 w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/25 transition-colors text-white cursor-pointer"
              aria-label="Previous"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
          )}

          {/* Media content */}
          <div className="relative w-full h-full flex items-center justify-center p-2 sm:p-5">
            {!hasMedia ? (
              <div className="flex flex-col items-center gap-4 text-white">
                <img src={reyu} className="w-40 h-40 opacity-50 object-contain" />
                <p className="text-gray-400">No media available for this diamond</p>
              </div>
            ) : mediaItems[activeIndex]?.type === 'image' ? (
              <img
                src={mediaItems[activeIndex].url}
                alt="Diamond maximized"
                className="max-w-full max-h-full object-contain"
              />
            ) : (
              isDirectVideo(mediaItems[activeIndex]?.url) ? (
                <video
                  src={mediaItems[activeIndex]?.url}
                  className="max-w-full max-h-full"
                  controls
                  autoPlay
                  muted
                  loop
                  playsInline
                />
              ) : (
                <iframe
                  src={mediaItems[activeIndex]?.url}
                  className="w-full h-full border-0 max-w-7xl aspect-video"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )
            )}
          </div>

          {/* Next button */}
          {mediaItems.length > 1 && (
            <button
              onClick={() => setActiveIndex((prev) => (prev + 1) % mediaItems.length)}
              className="absolute right-3 sm:right-6 z-10 w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/25 transition-colors text-white cursor-pointer"
              aria-label="Next"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          )}

          {/* Thumbnail strip at bottom */}
          {Array.isArray(mediaItems) && mediaItems.length > 1 && (
            <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex gap-2 overflow-x-auto max-w-[90vw] px-2 [&::-webkit-scrollbar]:hidden">
              {mediaItems.map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => setActiveIndex(idx)}
                  className={`
                    w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden cursor-pointer shrink-0 transition-all
                    ${idx === activeIndex ? "ring-2 ring-white opacity-100" : "opacity-50 hover:opacity-80"}
                  `}
                >
                  {item.type === "video" ? (
                    <video src={item.url} className="w-full h-full object-cover" muted playsInline />
                  ) : (
                    <img src={item.url} alt={`thumb-${idx}`} className="w-full h-full object-cover" />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Counter */}
          {mediaItems.length > 1 && (
            <div className="absolute top-4 sm:top-6 left-1/2 -translate-x-1/2 text-white/70 text-sm font-medium bg-black/30 px-3 py-1 rounded-full">
              {activeIndex + 1} / {mediaItems.length}
            </div>
          )}
        </div>
      )}
    </>
  )
}