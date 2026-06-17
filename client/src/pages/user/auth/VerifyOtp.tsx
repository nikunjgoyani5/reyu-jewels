import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "../../../hooks/reduxHooks";
import { verifyOtpRequest, resendOtpRequest, clearMessage, clearError, resetAuthState } from "../../../redux/auth/authSlice";
import SideImage from "../../../assets/authimages/otpsidebar.png";
import { ArrowLeft } from "lucide-react";
import { verifyOtpSchema, type VerifyOtpFormData } from "../../../validation/auth.validation";
import { checkIsAdmin } from "../../../utils/constants/authUtils";

export default function VerifyOtpPage() {
    const {
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm<VerifyOtpFormData>({
        resolver: zodResolver(verifyOtpSchema),
        defaultValues: { otp: ["", "", "", "", "", ""] },
    });

    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useAppDispatch();
    const { verifyOtpLoading, resendOtpLoading, error, message, user } = useAppSelector((state) => state.auth);

    // Extracted from navigate state (passed from Register or Forgot Password pages)
    const stateEmail = location.state?.email;

    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [timeLeft, setTimeLeft] = useState(180);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    /* Strips leading spaces from text fields */
    const noLeadingSpace = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const el = e.target;
        el.value = el.value.replace(/^\s+/, "");
    };

    /* On blur, fully trim the value */
    const trimOnBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const el = e.target;
        el.value = el.value.trim();
        // Dispatch a native input event so React Hook Form picks up the trimmed value
        el.dispatchEvent(new Event("input", { bubbles: true }));
    };

    useEffect(() => {
        dispatch(resetAuthState());
    }, [dispatch]);

    useEffect(() => {
        setValue("otp", otp, { shouldValidate: false });
    }, [otp, setValue]);

    useEffect(() => {
        if (message) {
            dispatch(clearMessage());
            // Only redirect to dashboard if we have a user session (meaning verification was successful)
            // We use resetAuthState initially, so user is only set after verifyOtpSuccess
            if (user) {
                if (checkIsAdmin(user?.role)) {
                    navigate("/admin/dashboard");
                } else {
                    navigate("/user/dashboard");
                }
            }
        }
        if (error) {
            dispatch(clearError());
        }
    }, [message, error, dispatch, navigate, user]);

    useEffect(() => {
        if (timeLeft <= 0) return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft]);

    const handleChange = (index: number, value: string) => {
        if (isNaN(Number(value))) return;

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        if (value !== "" && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (index: number, e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData("text").trim();
        const digits = pastedData.replace(/\D/g, "").split("");

        if (digits.length === 0) return;

        const newOtp = [...otp];
        let lastUpdatedIndex = index;

        for (let i = 0; i < digits.length && index + i < 6; i++) {
            newOtp[index + i] = digits[i];
            lastUpdatedIndex = index + i;
        }

        setOtp(newOtp);

        // Move focus to the next empty input or the last filled one
        const targetIndex = lastUpdatedIndex + 1 < 6 ? lastUpdatedIndex + 1 : 5;
        inputRefs.current[targetIndex]?.focus();
    };

    const onSubmit = (data: VerifyOtpFormData) => {
        const payload = {
            email: stateEmail || user?.email,
            otp: String(data.otp.join(""))
        };

        if (!payload.email) {
            toast.error("Email not found. Please try logging in again.");
            return;
        }

        dispatch(verifyOtpRequest(payload));
    };

    const handleResendOtp = () => {
        const email = stateEmail || user?.email;
        if (!email) {
            toast.error("Email not found. Cannot resend OTP.");
            return;
        }
        dispatch(resendOtpRequest({ email }));
        setTimeLeft(180);
        setOtp(["", "", "", "", "", ""]);
    };

    return (
        <div className="flex w-full h-dvh overflow-hidden scrollbar-hide">
            {/* Left Image */}
            <div className="hidden lg:block lg:w-[50%] h-full relative">
                <img
                    src={SideImage}
                    alt="Side"
                    className="w-full h-full object-cover"
                />
            </div>

            {/* Right Form Section */}
            <div className="flex flex-col w-full lg:w-[50%] h-full bg-[#F6F6F6] overflow-y-auto scrollbar-hide">
                <div className="flex-1 flex flex-col justify-center items-center px-4 sm:px-10 py-8 w-full">

                    <div className="w-full max-w-100 2xl:max-w-125 flex flex-col items-center">
                        <div className="text-center mb-10 mt-10">
                            <h1 className="font-poppins text-[28px] font-medium text-gray-800 mb-2">OTP Verification</h1>
                            <p className="font-poppins text-sm text-[#666666] font-light">
                                Enter the 6-digit code sent to{" "}
                                <span className="font-medium text-gray-800">{stateEmail || user?.email || "your email"}</span>
                            </p>
                        </div>

                        <form id="otp-form" onSubmit={handleSubmit(onSubmit)} className="w-full">
                            <div className="flex flex-col items-center justify-center mb-8 w-full relative">
                                <div className="flex justify-center gap-2 md:gap-3 w-full">
                                    {otp.map((digit, index) => (
                                        <input
                                            key={index}
                                            ref={(el) => {
                                                inputRefs.current[index] = el;
                                            }}
                                            type="text"
                                            maxLength={1}
                                            value={digit}
                                            disabled={timeLeft === 0}
                                            onChange={(e) => {
                                                noLeadingSpace(e);
                                                handleChange(index, e.target.value);
                                            }}
                                            onBlur={trimOnBlur}
                                            onKeyDown={(e) => handleKeyDown(index, e)}
                                            onPaste={(e) => handlePaste(index, e)}
                                            className={`w-10 h-12 md:w-12 md:h-12 text-center text-lg font-medium bg-white border rounded focus:outline-none focus:ring-1 focus:ring-[#7A5C3E] ${errors.otp ? "border-red-500" : "border-gray-200"
                                                } ${timeLeft === 0 ? "opacity-50 cursor-not-allowed bg-gray-100" : ""}`}
                                        />
                                    ))}
                                </div>
                                {errors.otp && (
                                    <p className="text-red-500 text-xs mt-2 absolute -bottom-6 shrink-0">{errors.otp.message || "Invalid OTP"}</p>
                                )}
                            </div>
                        </form>

                        <div className="text-center mb-8">
                            <p className="text-[13px] text-gray-500 mb-2">
                                {timeLeft > 0 ? (
                                    <>Resend code in {Math.floor(timeLeft / 60).toString().padStart(2, '0')}:{(timeLeft % 60).toString().padStart(2, '0')}</>
                                ) : (
                                    <span className="text-red-500 font-medium">OTP Expired</span>
                                )}
                            </p>
                            <button
                                type="button"
                                onClick={handleResendOtp}
                                disabled={resendOtpLoading || timeLeft > 0}
                                className={`font-semibold text-xs leading-4 tracking-[1.2px] uppercase text-center transition-colors ${resendOtpLoading || timeLeft > 0
                                    ? "text-[#9CA3AF] cursor-not-allowed"
                                    : "text-[#70563F] hover:underline cursor-pointer"
                                    }`}
                            >
                                RESEND CODE
                            </button>
                        </div>

                        <div className="w-full flex justify-center mb-12 mt-4">
                            <button
                                type="submit"
                                form="otp-form"
                                disabled={verifyOtpLoading || timeLeft === 0}
                                className="w-full sm:w-50 md:w-62.5 bg-[#70563F] text-white font-light py-3.5 h-14 rounded-md transition-colors text-[18px] leading-[100%] disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                            >
                                {verifyOtpLoading ? "VERIFYING..." : "VERIFY OTP"}
                            </button>
                        </div>

                        <div className="text-center pb-4">
                            <button
                                type="button"
                                onClick={() => navigate("/login")}
                                className="text-[13px] flex items-center justify-center gap-2 mx-auto transition-colors cursor-pointer"
                            >
                                <ArrowLeft size={16} /> Back to login
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}