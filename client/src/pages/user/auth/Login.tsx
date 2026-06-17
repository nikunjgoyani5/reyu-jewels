import { useState, useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
// import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "../../../hooks/reduxHooks";
import { loginRequest, resendOtpRequest, clearMessage, clearError, resetAuthState } from "../../../redux/auth/authSlice";
import SideImage from "../../../assets/authimages/SideImage.png";
import { Eye, EyeOff } from "lucide-react";
import { loginSchema, type LoginFormData } from "../../../validation/auth.validation";
import { checkIsAdmin } from "../../../utils/constants/authUtils";
import { encryptData, decryptData } from "../../../utils/encryptionUtils";

export default function LoginPage() {
    const {
        register,
        handleSubmit,
        control,
        formState: { errors },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            identifier: localStorage.getItem("reyu_remembered_identifier") || "",
            // Password is now stored and retrieved in an encrypted format for better security
            password: decryptData(localStorage.getItem("reyu_remembered_password") || ""),
            rememberMe: !!localStorage.getItem("reyu_remembered_identifier"),
        },
    });

    const watchIdentifier = useWatch({ name: "identifier", control });

    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { loginLoading, error, message, user } = useAppSelector((state) => state.auth);
    const [showPassword, setShowPassword] = useState(false);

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
        if (message) {
            dispatch(clearMessage());
            if (checkIsAdmin(user?.role)) {
                navigate("/admin/dashboard");
            } else {
                navigate("/user/dashboard");
            }
        }
        if (error) {
            const isUnverified = error.toLowerCase().includes("verify") || error.toLowerCase().includes("verification");

            if (isUnverified) {
                dispatch(clearError());
                // Trigger resend OTP
                dispatch(resendOtpRequest({ email: watchIdentifier }));
                navigate("/verify-otp", { state: { email: watchIdentifier } });
            } else {
                dispatch(clearError());
            }
        }
    }, [message, error, dispatch, navigate, user, watchIdentifier]);

    const onSubmit = (data: LoginFormData) => {
        if (data.rememberMe) {
            localStorage.setItem("reyu_remembered_identifier", data.identifier);
            localStorage.setItem("reyu_remembered_password", encryptData(data.password));
        } else {
            localStorage.removeItem("reyu_remembered_identifier");
            localStorage.removeItem("reyu_remembered_password");
        }
        dispatch(loginRequest({
            email: data.identifier,
            password: data.password
        }));
    };

    return (
        <div className="flex w-full h-dvh overflow-hidden scrollbar-hide">

            {/* Left Image */}
            <div className="hidden lg:block lg:w-[57.6%] h-full">
                <img
                    src={SideImage}
                    alt="Side"
                    className="w-full h-full object-cover"
                />
            </div>

            {/* Right Form Section */}
            <div className="flex flex-col w-full lg:w-[42.4%] h-full bg-[#F6F6F6] justify-between overflow-y-auto scrollbar-hide">
                <div className="flex-1 flex flex-col justify-center items-center px-4 sm:px-10 py-12 w-full">
                    <div className="w-full max-w-125 2xl:max-w-150 flex flex-col">
                        <div className="text-center mb-10">
                            <h1 className="text-[28px] font-medium text-gray-800 mb-2">Log in</h1>
                            <p className="text-sm text-gray-500">To access your account</p>
                        </div>

                        <form id="login-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                            <div>
                                <label className="block text-sm text-[#666666] font-normal mb-1.5">Enter email *</label>
                                <input
                                    type="text"
                                    autoComplete="username"
                                    {...register("identifier", {
                                        onChange: noLeadingSpace,
                                        onBlur: trimOnBlur
                                    })}
                                    placeholder="Enter email"
                                    className={`w-full bg-white border rounded px-3 py-2.5 text-gray-700 text-sm focus:outline-none focus:ring-1 focus:ring-[#7A5C3E] ${errors.identifier ? "border-red-500" : "border-gray-200"
                                        }`}
                                />
                                {errors.identifier && (
                                    <p className="text-red-500 text-xs mt-1">{errors.identifier.message}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm text-[#666666] font-normal mb-1.5">Password *</label>
                                <div className="relative">
                                    <input
                                        {...register("password", {
                                            onChange: noLeadingSpace,
                                            onBlur: trimOnBlur
                                        })}
                                        type={showPassword ? "text" : "password"}
                                        autoComplete="current-password"
                                        placeholder="Enter password"
                                        className={`w-full bg-white border rounded px-3 pr-20 py-2.5 text-gray-700 text-sm focus:outline-none focus:ring-1 focus:ring-[#7A5C3E] ${errors.password ? "border-red-500" : "border-gray-200"
                                            }`}
                                    />
                                    <button
                                        type="button"
                                        onMouseDown={(e) => {
                                            e.preventDefault();
                                            setShowPassword(!showPassword);
                                        }}
                                        className="absolute inset-y-0 right-2 flex items-center gap-1 text-[11px] text-gray-500 hover:text-gray-700 px-2 cursor-pointer z-10"
                                    >
                                        {/* {showPassword ? <EyeOff size={18} /> : <Eye size={18} />} */}
                                        {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}

                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
                                )}
                                <div className="flex items-center mt-3">
                                    <label className="flex items-center gap-2 cursor-pointer group">
                                        <div className="relative flex items-center">
                                            <input
                                                type="checkbox"
                                                {...register("rememberMe")}
                                                className="peer appearance-none w-4 h-4 border border-gray-300 rounded checked:bg-[#70563F] checked:border-[#70563F] transition-all cursor-pointer"
                                            />
                                            <svg
                                                className="absolute w-2.5 h-2.5 text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                                strokeWidth="4"
                                            >
                                                <path d="M5 13l4 4L19 7" />
                                            </svg>
                                        </div>
                                        <span className="text-sm font-light text-[#666666] group-hover:text-gray-800 transition-colors">
                                            Remember me
                                        </span>
                                    </label>
                                </div>
                                <div className="flex flex-row justify-between items-center mt-4 w-full">
                                    <button
                                        type="button"
                                        onClick={() => navigate("/register")}
                                        className="font-poppins text-sm text-black underline text-light transition-colors cursor-pointer"
                                    >
                                        New Registration
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => navigate("/forgot-password")}
                                        className="font-poppins text-sm text-black underline text-light transition-colors cursor-pointer"
                                    >
                                        forgot password
                                    </button>
                                </div>
                            </div>
                        </form>

                        <div className="mt-10 flex flex-col items-center justify-center">
                            <button
                                type="submit"
                                form="login-form"
                                disabled={loginLoading}
                                className="w-full sm:w-62.5  max-w-100 h-14 bg-[#70563F]  text-white font-light text-[18px] leading-[100%] text-center rounded transition-colors flex items-center justify-center mx-auto disabled:opacity-70 cursor-pointer"
                            >
                                {loginLoading ? "Logging in..." : "Log in"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Bottom Section */}
                <div className="bg-white py-8 lg:py-10 px-4 sm:px-6 flex flex-col items-center justify-center w-full flex-none">
                    <p className="text-[15px] font-normal mb-4">Don't have an account?</p>
                    <button
                        onClick={() => navigate("/register")}
                        className="w-full sm:w-62.5  max-w-100 h-14 bg-[#70563F]  text-white font-light text-[18px] leading-[100%] text-center rounded transition-colors flex items-center justify-center mx-auto cursor-pointer">
                        Create an account
                    </button>
                </div>
            </div>
        </div>
    );
}