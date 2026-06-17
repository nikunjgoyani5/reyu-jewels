import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "../../../hooks/reduxHooks";
import { resetPasswordRequest, clearMessage, clearError, resetAuthState } from "../../../redux/auth/authSlice";
import SideImage from "../../../assets/authimages/SideImage.png";
import { resetPasswordSchema, type ResetPasswordFormData } from "../../../validation/auth.validation";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export default function ResetPasswordPage() {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ResetPasswordFormData>({
        resolver: zodResolver(resetPasswordSchema),
    });

    const navigate = useNavigate();

    const urlString = window.location.href;
    const jwtStartIndex = urlString.indexOf('eyJ');
    const token = jwtStartIndex !== -1 ? urlString.substring(jwtStartIndex) : null;

    const dispatch = useAppDispatch();
    const { resetPasswordLoading, error, message } = useAppSelector((state) => state.auth);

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

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    useEffect(() => {
        if (message) {
            dispatch(clearMessage());
            navigate("/login");
        }
        if (error) {
            dispatch(clearError());
        }
    }, [message, error, dispatch, navigate]);

    const onSubmit = (data: ResetPasswordFormData) => {
        if (!token) {
            toast.error("Invalid or missing reset token");
            return;
        }
        dispatch(resetPasswordRequest({
            token,
            password: data.newPassword,
            confirmPassword: data.confirmPassword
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
                    <div className="w-full max-w-100 2xl:max-w-125 flex flex-col">
                        <div className="text-center mb-10">
                            <h1 className="font-poppins text-[32px] font-medium leading-[100%] text-gray-800 mb-2">Reset Password</h1>
                            <p className="font-poppins font-light text-[15px] leading-[100%] text-[#666666]">
                                Create a new password for your account.
                            </p>
                        </div>

                        <form id="reset-password-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                            <div>
                                <label className="font-poppins block text-sm text-left text-[#666666] mb-1.5">New Password *</label>
                                <div className="relative">
                                    <input
                                        {...register("newPassword", {
                                            onChange: noLeadingSpace,
                                            onBlur: trimOnBlur
                                        })}
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter new password"
                                        className={`w-full bg-white border rounded px-3 pr-20 py-2.5  text-sm text-[#666666] focus:outline-none focus:ring-1 focus:ring-[#70563F] ${errors.newPassword ? "border-red-500" : "border-gray-200"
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
                                {errors.newPassword && (
                                    <p className="text-red-500 text-xs mt-1">{errors.newPassword.message}</p>
                                )}
                            </div>
                            <div>
                                <label className="font-poppins block text-sm text-left text-gray-600 mb-1.5">Confirm New Password *</label>
                                <div className="relative">
                                    <input
                                        {...register("confirmPassword", {
                                            onChange: noLeadingSpace,
                                            onBlur: trimOnBlur
                                        })}
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="Confirm new password"
                                        className={`w-full bg-white border rounded px-3 pr-20 py-2.5 text-gray-700 text-sm focus:outline-none focus:ring-1 focus:ring-[#70563F] ${errors.confirmPassword ? "border-red-500" : "border-gray-200"
                                            }`}
                                    />
                                    <button
                                        type="button"
                                        onMouseDown={(e) => {
                                            e.preventDefault();
                                            setShowConfirmPassword(!showConfirmPassword);
                                        }}
                                        className="absolute inset-y-0 right-2 flex items-center gap-1 text-[11px] text-gray-500 hover:text-gray-700 px-2 cursor-pointer z-10"
                                    >
                                        {/* {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />} */}
                                        {showConfirmPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                                    </button>
                                </div>
                                {errors.confirmPassword && (
                                    <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>
                                )}
                            </div>
                        </form>
                    </div>
                </div>

                <div className="bg-white py-8 lg:py-10 flex flex-col items-center justify-center border-t border-gray-100 flex-none px-4 sm:px-6 lg:px-10 w-full">
                    <button
                        type="submit"
                        form="reset-password-form"
                        disabled={resetPasswordLoading}
                        className="w-full sm:w-50 h-14 bg-[#70563F] text-white font-light text-[18px] leading-[100%] text-center rounded-md transition-colors flex items-center justify-center disabled:opacity-70 cursor-pointer"
                    >
                        {resetPasswordLoading ? "Resetting..." : "Reset Password"}
                    </button>
                </div>
            </div>
        </div>
    );
}