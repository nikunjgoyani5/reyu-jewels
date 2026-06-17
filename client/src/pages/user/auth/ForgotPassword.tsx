import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
// import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "../../../hooks/reduxHooks";
import { forgotPasswordRequest, clearMessage, clearError, resetAuthState } from "../../../redux/auth/authSlice";
import SideImage from "../../../assets/authimages/SideImage.png";
import { forgotPasswordSchema, type ForgotPasswordFormData } from "../../../validation/auth.validation";

export default function ForgotPasswordPage() {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ForgotPasswordFormData>({
        resolver: zodResolver(forgotPasswordSchema),
    });

    const dispatch = useAppDispatch();
    const { forgotPasswordLoading, error, message } = useAppSelector((state) => state.auth);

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
        }
        if (error) {
            dispatch(clearError());
        }
    }, [message, error, dispatch]);

    const onSubmit = (data: ForgotPasswordFormData) => {
        dispatch(forgotPasswordRequest({ email: data.email }));
    };

    return (
        <div className="flex w-full h-dvh overflow-hidden scrollbar-hide">
            <div className="hidden lg:block lg:w-[57.6%] h-full relative">
                <img
                    src={SideImage}
                    alt="Side"
                    className="w-full h-full object-cover"
                />
            </div>

            {/* Form section */}
            <div className="flex flex-col w-full lg:w-[42.4%] h-full bg-[#F6F6F6] justify-between overflow-y-auto scrollbar-hide">
                <div className="flex-1 flex flex-col justify-center items-center px-4 sm:px-10 py-12 w-full">
                    <div className="w-full max-w-100 2xl:max-w-125 flex flex-col">
                        <div className="text-center mb-10">
                            <h1 className="font-poppins text-[32px] font-medium leading-[100%] mb-2 text-gray-800">
                                Forgot Password
                            </h1>
                        </div>

                        <form id="forgot-password-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                            <div>
                                <label className="font-poppins text-sm leading-[100%] text-left text-[#666666] mb-1.5 block">
                                    Email *
                                </label>
                                <input
                                    type="text"
                                    {...register("email", {
                                        onChange: noLeadingSpace,
                                        onBlur: trimOnBlur
                                    })}
                                    placeholder="Enter email address"
                                    className={`w-full bg-white border outline-none rounded px-3 py-2.5 text-gray-700 text-sm focus:ring-1 focus:ring-[#70563F] ${errors.email ? "border-red-500" : "border-[#D1D5DB]"
                                        }`}
                                />
                                {errors.email && (
                                    <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
                                )}
                            </div>
                        </form>
                    </div>
                </div>

                <div className="bg-white py-8 lg:py-10 flex flex-col items-center justify-center border-t border-gray-100 flex-none px-4 sm:px-6 lg:px-10 w-full">
                    <button
                        type="submit"
                        form="forgot-password-form"
                        disabled={forgotPasswordLoading}
                        className="w-full sm:w-50 h-14 bg-[#70563F] text-white font-light text-[18px] leading-[100%] text-center rounded-md transition-colors flex items-center justify-center disabled:opacity-70 cursor-pointer"
                    >
                        {forgotPasswordLoading ? "Submitting..." : "Submit"}
                    </button>
                </div>
            </div>
        </div>
    );
}