import React, { useState, useRef, useEffect } from "react";
import { useForm, useWatch, Controller, type UseFormRegisterReturn } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
// import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "../../../hooks/reduxHooks";
import { registerRequest, resendOtpRequest, clearMessage, clearError, resetAuthState } from "../../../redux/auth/authSlice";
import { BUSINESS_TYPES } from "../../../utils/constants/businesstypes";
import SideImage from "../../../assets/authimages/SideImage.png";
import { registerSchema, type RegisterFormData } from "../../../validation/auth.validation";
import { ChevronDown, Eye, EyeOff } from "lucide-react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

export default function RegisterPage() {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { registerLoading, error, message } = useAppSelector((state) => state.auth);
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

  const watchEmail = useWatch({ name: "email", control });

  useEffect(() => {
    dispatch(resetAuthState());
  }, [dispatch]);

  useEffect(() => {
    if (message) {
      dispatch(clearMessage());
      // Pass the email state to verify-otp so it knows which user to verify
      navigate("/verify-otp", { state: { email: watchEmail } });
    }
    if (error) {
      const isUnverified = error.toLowerCase().includes("verify") || error.toLowerCase().includes("verification") || error === "Email already exists";
      
      if (isUnverified) {
        dispatch(clearError());
        // Trigger resend OTP so the user actually gets a code
        dispatch(resendOtpRequest({ email: watchEmail }));
        navigate("/verify-otp", { state: { email: watchEmail } });
      } else {
        dispatch(clearError());
      }
    }
  }, [message, error, dispatch, navigate, watchEmail]);

  const onSubmit = (data: RegisterFormData) => {
    const payload = {
      fullName: data.fullName,
      companyName: data.companyName,
      userName: data.userName,
      email: data.email,
      password: data.password,
      contactNo: data.contactNo,
      businessType: data.businessType,
      country: data.country
    };

    dispatch(registerRequest(payload));
  };

  const handleLoginRedirect = (e: React.MouseEvent) => {
    e.preventDefault();
    navigate("/login");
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


        {/* Top Content */}
        <div className="flex-1 flex flex-col justify-center items-center px-4 sm:px-10 md:px-12 py-8 lg:py-10 w-full">
          <div className="w-full max-w-137.5 2xl:max-w-175 flex flex-col">
            <h1 className="text-[24px] sm:text-[28px] font-medium text-gray-800 text-center mb-8">
              Create your Account
            </h1>

            {/* Fields */}
            <form id="register-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">

              <Field label="Full Name *" type="text" registration={register("fullName", { onChange: noLeadingSpace, onBlur: trimOnBlur })} placeholder="Enter full name" error={errors.fullName?.message} />
              <Field label="Company Name" type="text" registration={register("companyName", { onChange: noLeadingSpace, onBlur: trimOnBlur })} placeholder="Enter company name" error={errors.companyName?.message} />
              <Field label="Username *" type="text" registration={register("userName", { onChange: noLeadingSpace, onBlur: trimOnBlur })} placeholder="Enter username" error={errors.userName?.message} />
              <Field label="Email *" type="text" registration={register("email", { onChange: noLeadingSpace, onBlur: trimOnBlur })} placeholder="Enter email address" error={errors.email?.message} />
              <Field
                label="Password *"
                type={showPassword ? "text" : "password"}
                registration={register("password", { onChange: noLeadingSpace, onBlur: trimOnBlur })}
                placeholder="Enter password"
                error={errors.password?.message}
                icon={
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setShowPassword(!showPassword);
                    }}
                    className="flex items-center gap-1 text-[11px] text-gray-500 hover:text-gray-700 transition-colors px-2 py-1 -mr-1 cursor-pointer z-10 relative"
                  >
                    {/* {showPassword ? <EyeOff size={18} /> : <Eye size={18} />} */}
                    {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                  </button>
                }
              />

              <div className="w-full">
                <label className="block text-sm text-[#666666] font-normal mb-1">Contact No *</label>
                <Controller
                  name="contactNo"
                  control={control}
                  render={({ field: { onChange, value } }) => (
                    <PhoneInput
                      country={"in"}
                      value={value}
                      onChange={(phone, countryData: any) => {
                        onChange("+" + phone);
                        // Auto-fill country based on phone selection
                        if (countryData && countryData.name) {
                          setValue("country", countryData.name, { shouldValidate: true });
                        }
                      }}
                      inputStyle={{
                        width: "100%",
                        height: "44px",
                        borderRadius: "0.25rem",
                        borderColor: errors.contactNo ? "#ef4444" : "#e5e7eb",
                      }}
                      buttonStyle={{
                        borderColor: errors.contactNo ? "#ef4444" : "#e5e7eb",
                      }}
                    />
                  )}
                />
                {errors.contactNo && <p className="text-red-500 text-xs mt-1">{errors.contactNo.message}</p>}
              </div>

              <SelectField
                label="Business Type *"
                registration={register("businessType")}
                error={errors.businessType?.message}
                options={[
                  { value: "", label: "Select Business Type" },
                  ...BUSINESS_TYPES,
                ]}
                icon={<ChevronDown className="w-5 h-5" />}
              />

              <div className="w-full">
                <label className="block text-sm text-[#666666] font-normal mb-1">Country *</label>
                <input
                  type="text"
                  {...register("country")}
                  readOnly
                  placeholder="Auto-filled from Contact No"
                  className={`w-full bg-gray-50 border rounded py-2.5 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#7A5C3E] ${errors.country ? "border-red-500" : "border-gray-200"
                    }`}
                />
                {errors.country && <p className="text-red-500 text-xs mt-1">{errors.country.message}</p>}
              </div>
            </form>
            <div className="mt-10 flex flex-col items-center justify-center">
              <button
                type="submit"
                form="register-form"
                disabled={registerLoading}
                className="w-full sm:w-62.5 max-w-100 h-14 bg-[#70563F] text-white font-light text-[18px] leading-[100%] text-center rounded transition-colors flex items-center justify-center mx-auto disabled:opacity-70 cursor-pointer"
              >
                {registerLoading ? "Signing Up..." : "Sign Up"}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="bg-white py-8 lg:py-10 px-4 sm:px-6 flex flex-col items-center justify-center w-full flex-none">
          <p className="text-[15px] font-normal mb-4">Already have an account?</p>
          <button
            type="button"
            onClick={handleLoginRedirect}
            className="w-full sm:w-62.5 max-w-100 h-14 bg-[#70563F] text-white font-light text-[18px] leading-[100%] text-center rounded transition-colors flex items-center justify-center mx-auto cursor-pointer"
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Input Field ---------- */

function Field({
  label,
  type,
  registration,
  placeholder,
  error,
  icon,
}: {
  label: string;
  type: string;
  registration: UseFormRegisterReturn;
  placeholder?: string;
  error?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="w-full">
      <label className="block text-sm text-[#666666] font-normal mb-1">{label}</label>
      <div className="relative">
        <input
          {...registration}
          type={type}
          placeholder={placeholder}
          className={`w-full bg-white border rounded py-2.5 pl-3 ${icon ? "pr-20" : "pr-3"} text-sm focus:outline-none focus:ring-1 focus:ring-[#7A5C3E] ${error ? "border-red-500" : "border-gray-200"
            }`}
        />
        {icon && (
          <div className="absolute inset-y-0 right-1 flex items-center">
            {icon}
          </div>
        )}
      </div>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}


/* ---------- Select Field ---------- */

function SelectField({
  label,
  registration,
  error,
  options,
  icon,
}: {
  label: string;
  registration: UseFormRegisterReturn;
  error?: string;
  options: { value: string; label: string }[];
  icon?: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (value: string, label: string) => {
    setSelectedValue(label);
    setIsOpen(false);
    registration.onChange({
      target: { name: registration.name, value: value },
      type: "change",
    } as unknown as React.ChangeEvent<HTMLSelectElement>);
  };

  return (
    <div className="w-full relative" ref={dropdownRef}>
      <label className="block text-sm text-[#666666] font-normal mb-1">{label}</label>

      <div
        className={`relative cursor-pointer w-full bg-white border rounded pl-3 ${icon ? "pr-10" : "px-3"} py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#7A5C3E] ${error ? "border-red-500" : "border-gray-200"}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={selectedValue ? "text-black" : "text-gray-500"}>
          {selectedValue || options[0]?.label || "Select..."}
        </span>

        {icon && (
          <div className={`absolute inset-y-0 right-3 flex items-center pointer-events-none text-[#666666] transition-transform ${isOpen ? "rotate-180" : ""}`}>
            {icon}
          </div>
        )}
      </div>

      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded shadow-lg max-h-60 overflow-y-auto">
          {options.map((opt) => (
            <div
              key={opt.value}
              className={`px-3 py-2 text-sm cursor-pointer hover:bg-gray-100 ${selectedValue === opt.label ? "bg-gray-50 font-medium" : ""}`}
              onClick={() => handleSelect(opt.value, opt.label)}
            >
              {opt.label}
            </div>
          ))}
        </div>
      )}

      {/* Hidden input to link react-hook-form registration ref */}
      <input type="hidden" {...registration} value={options.find(o => o.label === selectedValue)?.value || ""} />

      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}
