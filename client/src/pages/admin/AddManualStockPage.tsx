import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import AddManualStock, { type StockFormValues } from "../../components/Admin/StockInventoryPage/Addmanualstock";
import { addDiamondRequest, resetDiamondState } from "../../redux/diamond/diamondSlice";
import { type RootState } from "../../redux/store";

export default function AddManualStockPage() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { loading, success } = useSelector((state: RootState) => state.diamond);
    const [isSubmitted, setIsSubmitted] = useState(false);

    // Clear any previous global diamond state errors/success flags on mount
    useEffect(() => {
        dispatch(resetDiamondState());
    }, [dispatch]);

    useEffect(() => {
        if (success && isSubmitted) {
            // Optional: Show toast notification here
            // Reset state and redirect back to stock list
            dispatch(resetDiamondState());
            navigate("/admin/stock");
        }
    }, [success, isSubmitted, navigate, dispatch]);

    const handleSubmit = (data: StockFormValues & {
        diamondImages: any[];
        certFile: File | null; certUrl: string;
        videoFile: File | null; videoUrl: string;
        nonCertified?: boolean;
    }) => {
        setIsSubmitted(true);
        const formData = new FormData();

        const isNonCert = !!data.nonCertified;

        // ── 1. Identification ──────────────────────────────────────────
        if(!isNonCert){

            formData.append("certificateNumber",  (data.certificateNo || ""));
        }
        formData.append("growthType", data.growthType || "");
        formData.append("lab", isNonCert ? "None" : (data.lab || ""));
        formData.append("availabilityStatus", data.status || "");
        formData.append("stoneId", data.stoneId || "");
        formData.append("inscription", isNonCert ? "None" : (data.inscription || ""));
        formData.append("nonCertified", isNonCert ? "true" : "false");

        // ── 2. Diamond Specifications ──────────────────────────────────
        formData.append("shape", data.shape || "");
        formData.append("carat", data.carat || "");
        formData.append("colorType", data.colorType);

        if (data.colorType === "White") {
            formData.append("whiteColor", data.whiteColor || "");
        } else {
            formData.append("fancyPrimaryColor", data.fancyPrimaryColor || "");
            formData.append("fancySecondaryColor", data.fancySecondaryColor || "");
            formData.append("overtone", data.overtone || "");
            formData.append("fancyIntensity", data.intensity || "");
        }

        formData.append("clarity", data.clarity || "");
        formData.append("cut", data.cut || "");
        formData.append("polish", data.polish || "");
        formData.append("symmetry", data.symmetry || "");

        // Fluorescence
        formData.append("fluorIntensity", data.fluorIntensity || "");
        formData.append("fluorColor", data.fluorColor || "");

        // Key to Symbol (array → JSON string)
        formData.append("keyToSymbol", JSON.stringify(data.keyToSymbol || []));

        // Heart & Arrow (boolean → string)
        formData.append("heartAndArrow", String(data.heartAndArrow ?? false));

        // ── 3. Measurements ────────────────────────────────────────────
        formData.append("measLength", data.measLength || "");
        formData.append("measWidth", data.measWidth || "");
        formData.append("measHeight", data.measHeight || "");
        formData.append("ratio", data.ratio || "");
        formData.append("depth", data.depth || "");
        formData.append("table", data.table || "");
        formData.append("starLength", data.starLength || "");
        formData.append("lowerHalfLength", data.lowerHalfLength || "");

        // ── 4. Pricing ─────────────────────────────────────────────────
        formData.append("rapPrice", data.rapPrice || "");
        formData.append("pricePerCt", data.pricePerCt || "");
        formData.append("discount", data.discount || "");
        formData.append("totalPrice", data.totalPrice || "");
        formData.append("location", data.location || "");

        // ── 5. Proportion Details ──────────────────────────────────────
        formData.append("crownAngle", data.crownAngle || "");
        formData.append("crownHeight", data.crownHeight || "");
        formData.append("pavilionAngle", data.pavilionAngle || "");
        formData.append("pavilionHeight", data.pavilionHeight || "");
        formData.append("girdleMin", data.girdleMin || "");
        formData.append("girdleMax", data.girdleMax || "");
        formData.append("girdleCondition", data.girdleCondition || "");
        formData.append("girdlePercentage", data.girdlePercentage || "");
        formData.append("culet", data.culet || "");

        // ── 6. Additional Characteristics ─────────────────────────────
        formData.append("bgm", data.bgm || "");
        formData.append("milky", data.milky || "");
        formData.append("eyeClean", data.eyeClean || "");
        formData.append("shade", data.shade || "");
        formData.append("blackInclusion", data.blackInclusion || "");

        // ── 7. Description ─────────────────────────────────────────────
        formData.append("description", data.description || "");

        // ── 8. Media — Diamond Images ──────────────────────────────────
        // File uploads → append each as "images"
        // URL images   → append as JSON array "diamondImageUrls"
        const diamondImageUrls: string[] = [];

        data.diamondImages.forEach((img) => {
            if (img.type === "file") {
                formData.append("images", img.file);          // multiple files same key
            } else if (img.type === "url") {
                diamondImageUrls.push(img.url);
            }
        });

        if (diamondImageUrls.length > 0) {
            formData.append("images", JSON.stringify(diamondImageUrls));
        }

        // ── 9. Media — Certificate ─────────────────────────────────────
        if (!isNonCert) {
            if (data.certFile) {
                formData.append("certificateUrl", data.certFile);
            } else if (data.certUrl) {
                formData.append("certificateUrl", data.certUrl);
            }
        }

        // ── 10. Media — Video ──────────────────────────────────────────
        if (data.videoFile) {
            formData.append("video", data.videoFile);
        } else if (data.videoUrl) {
            formData.append("video", data.videoUrl);
        }

        dispatch(addDiamondRequest(formData));
    };

    const handleCancel = () => {
        navigate("/admin/stock");
    };

    return (
        <div className="relative">
            {/* {error && (
                <div className="absolute top-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded z-50">
                    <strong className="font-bold">Error!</strong>
                    <span className="block sm:inline"> {error}</span>
                </div>
            )} */}

            {loading && (
                <div className="absolute inset-0 bg-white/50 flex items-center justify-center z-50">
                    <span className="w-8 h-8 rounded-full border-4 border-slate-200 border-t-[#b8924a] animate-spin" />
                </div>
            )}

            <AddManualStock onSubmit={handleSubmit} onCancel={handleCancel} />
        </div>
    );
}
