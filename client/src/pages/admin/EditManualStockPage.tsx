import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import AddManualStock, { type StockFormValues } from "../../components/Admin/StockInventoryPage/Addmanualstock";
import { updateDiamondRequest, fetchDiamondDetailsRequest, resetDiamondState } from "../../redux/diamond/diamondSlice";
import { type RootState } from "../../redux/store";

export default function EditManualStockPage() {
    const { id } = useParams<{ id: string }>();
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { loading, success, diamondDetails } = useSelector((state: RootState) => state.diamond);
    const [isSubmitted, setIsSubmitted] = useState(false);

    // Initial load map
    useEffect(() => {
        dispatch(resetDiamondState());
        if (id) {
            dispatch(fetchDiamondDetailsRequest(id));
        }
    }, [dispatch, id]);

    useEffect(() => {
        if (success && isSubmitted) {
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
        if (!id) return;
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
            formData.append("intensity", data.intensity || "");
        }

        formData.append("clarity", data.clarity || "");
        formData.append("cut", data.cut || "");
        formData.append("polish", data.polish || "");
        formData.append("symmetry", data.symmetry || "");

        formData.append("fluorIntensity", data.fluorIntensity || "");
        formData.append("fluorColor", data.fluorColor || "");

        formData.append("keyToSymbol", JSON.stringify(data.keyToSymbol || []));
        formData.append("heartAndArrow", String(data.heartAndArrow ?? false));

        // ── 3. Measurements ────────────────────────────────────────────
        formData.append("measLength", data.measLength || "0");
        formData.append("measWidth", data.measWidth || "0");
        formData.append("measHeight", data.measHeight || "0");
        formData.append("ratio", data.ratio || "0");
        formData.append("depth", data.depth || "0");
        formData.append("table", data.table || "0");
        formData.append("starLength", data.starLength || "0");
        formData.append("lowerHalfLength", data.lowerHalfLength || "0");

        // ── 4. Pricing ─────────────────────────────────────────────────
        formData.append("rapPrice", data.rapPrice || "0");
        formData.append("pricePerCt", data.pricePerCt || "0");
        formData.append("discount", data.discount || "0");
        formData.append("totalPrice", data.totalPrice || "0");
        formData.append("location", data.location || "");

        // ── 5. Proportion Details ──────────────────────────────────────
        formData.append("crownAngle", data.crownAngle || "0");
        formData.append("crownHeight", data.crownHeight || "0");
        formData.append("pavilionAngle", data.pavilionAngle || "0");
        formData.append("pavilionHeight", data.pavilionHeight || "0");
        formData.append("girdleMin", data.girdleMin || "");
        formData.append("girdleMax", data.girdleMax || "");
        formData.append("girdleCondition", data.girdleCondition || "");
        formData.append("girdlePercentage", data.girdlePercentage || "0");
        formData.append("culet", data.culet || "");

        // ── 6. Additional Characteristics ─────────────────────────────
        formData.append("bgm", data.bgm || "NONE");
        formData.append("milky", data.milky || "");
        formData.append("eyeClean", data.eyeClean || "");
        formData.append("shade", data.shade || "");
        formData.append("blackInclusion", data.blackInclusion || "");

        // ── 7. Description ─────────────────────────────────────────────
        formData.append("description", data.description || "");

        // ── 8. Media — Diamond Images ──────────────────────────────────
        const diamondImageUrls: string[] = [];

        data.diamondImages.forEach((img) => {
            if (img.type === "file") {
                formData.append("images", img.file);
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

        dispatch(updateDiamondRequest({ id, data: formData }));
    };

    const handleCancel = () => {
        navigate("/admin/stock");
    };

    return (
        <div className="relative">
            {loading && (
                <div className="absolute inset-0 bg-white/50 flex items-center justify-center z-50">
                    <span className="w-8 h-8 rounded-full border-4 border-slate-200 border-t-[#b8924a] animate-spin" />
                </div>
            )}

            {diamondDetails && !loading ? (
                <AddManualStock
                    onSubmit={handleSubmit}
                    onCancel={handleCancel}
                    initialData={diamondDetails}
                    isEditMode={true}
                />
            ) : (
                <div className="min-h-[50vh] flex justify-center items-center">
                    <p className="text-slate-500">Loading diamond details...</p>
                </div>
            )}
        </div>
    );
}
