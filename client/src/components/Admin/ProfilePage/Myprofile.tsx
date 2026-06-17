import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

// ── External form config (validation rules, types, API, defaults)
import {
  type ProfileFormData,
  profileDefaultValues,
  profileValidationRules,
} from "../../../validation/myprofile_validations";
import { useSelector, useDispatch } from "react-redux";
import { type RootState } from "../../../redux/store";
import { fetchProfileRequest, updateProfileRequest } from "../../../redux/adminProfile/adminProfileSlice";

// ─── Icons ────────────────────────────────────────────────────────────────────

const UserIcon = () => (
  <svg className="w-[18px] h-[18px] text-[#45556C] shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
  </svg>
);

const BuildingIcon = () => (
  <svg className="w-[18px] h-[18px] text-[#45556C] shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
  </svg>
);

const MailIcon = () => (
  <svg className="w-[18px] h-[18px] text-[#45556C] shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
  </svg>
);

const PhoneIcon = () => (
  <svg className="w-[18px] h-[18px] text-[#45556C] shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.338c0-1.16.935-2.088 2.088-2.088h.93a2.088 2.088 0 0 1 2.088 2.088v.43c0 .765-.432 1.463-1.116 1.806l-.71.355a10.53 10.53 0 0 0 5.53 5.53l.355-.71a2.088 2.088 0 0 1 1.806-1.116h.43a2.088 2.088 0 0 1 2.088 2.088v.93a2.088 2.088 0 0 1-2.088 2.088c-7.454 0-13.5-6.046-13.5-13.5Z" />
  </svg>
);

const MapPinIcon = () => (
  <svg className="w-[18px] h-[18px] text-[#45556C] shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
  </svg>
);

const SaveIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
    <path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" />
    <path d="M7 3v4a1 1 0 0 0 1 1h7" />
  </svg>
);

// ─── Input Field ──────────────────────────────────────────────────────────────

interface InputFieldProps {
  label: string;
  icon: React.ReactNode;
  error?: string;
  multiline?: boolean;
  inputProps: React.InputHTMLAttributes<HTMLInputElement> &
  React.TextareaHTMLAttributes<HTMLTextAreaElement>;
}

function InputField({ label, icon, error, multiline, inputProps }: InputFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[13px] font-medium text-slate-500">{label}</label>
      <div
        className={[
          "flex items-start gap-3 px-4 py-3 rounded-lg border bg-[#f8f9fb] transition-all",
          error
            ? "border-red-400 ring-1 ring-red-300"
            : "border-slate-200 focus-within:border-[#b8924a] focus-within:ring-1 focus-within:ring-[#b8924a]/40",
        ].join(" ")}
      >
        <span className="mt-0.5">{icon}</span>
        {multiline ? (
          <textarea
            {...inputProps}
            rows={3}
            className="flex-1 bg-transparent font-medium text-[14px] text-[#45556C] outline-none resize-none placeholder-slate-300 leading-relaxed"
          />
        ) : (
          <input
            {...inputProps}
            className="flex-1 bg-transparent font-medium text-[14px] text-[#45556C] outline-none placeholder-slate-300"
          />
        )}
      </div>
      {error && (
        <p className="text-[11.5px] text-red-500 flex items-center gap-1 mt-0.5">
          <svg className="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
              clipRule="evenodd"
            />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function MyProfile() {
  const [saved, setSaved] = useState(false);
  const dispatch = useDispatch();

  const { user } = useSelector((store: RootState) => store.auth);
  const { profile, loading, updateLoading } = useSelector((store: RootState) => store.adminProfile);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormData>({
    defaultValues: profileDefaultValues, // ← from external config
  });

  useEffect(() => {
    dispatch(fetchProfileRequest());
  }, [dispatch]);

  // Pre-fill from Redux store
  useEffect(() => {
    const data = profile || user;
    if (data) {
      reset({
        fullName: data.fullName || "",
        companyName: data.companyName || "",
        email: data.email || "",
        contactNo: data.contactNo || "",
        // `user` type may not include `officeAddress`, but `profile` does.
        officeAddress: profile?.officeAddress ?? "",
      });
    }
  }, [profile, user, reset]);

  const onSubmit = (data: ProfileFormData) => {
    dispatch(updateProfileRequest(data));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleCancel = () => {
    const data = profile || user;
    if (data) {
      reset({
        fullName: data.fullName || "",
        companyName: data.companyName || "",
        email: data.email || "",
        contactNo: data.contactNo || "",
        officeAddress: profile?.officeAddress ?? "",
      });
    }
  };

  return (
    <>

      <div
        className="min-h-screen bg-[#f4f5f7] flex"
        style={{ fontFamily: "'Poppins', sans-serif" }}
      >
        {/* ── Main Content ── */}
        <main className="flex-1 p-8 overflow-auto">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-[20px] font-bold text-slate-800">My Profile</h1>
            <p className="text-[13px] text-[#A6A7A9] mt-1">
              Manage your account details and office information.
            </p>
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-7">
            {loading ? (
              <div className="space-y-5 animate-pulse">
                {[1, 2].map((row) => (
                  <div key={row} className="grid grid-cols-2 gap-5">
                    {[1, 2].map((col) => (
                      <div key={col}>
                        <div className="h-3 w-24 bg-slate-200 rounded mb-2" />
                        <div className="h-11 bg-slate-100 rounded-lg" />
                      </div>
                    ))}
                  </div>
                ))}
                <div>
                  <div className="h-3 w-24 bg-slate-200 rounded mb-2" />
                  <div className="h-20 bg-slate-100 rounded-lg" />
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate>

                {/* Row 1 — Full Name + Company Name */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <InputField
                    label="Full Name"
                    icon={<UserIcon />}
                    error={errors.fullName?.message}
                    inputProps={{
                      placeholder: "Enter your full name",
                      ...register("fullName", profileValidationRules.fullName), // ← from external config
                    }}
                  />
                  <InputField
                    label="Company Name"
                    icon={<BuildingIcon />}
                    error={errors.companyName?.message}
                    inputProps={{
                      placeholder: "Enter company name",
                      ...register("companyName", profileValidationRules.companyName), // ← from external config
                    }}
                  />
                </div>

                {/* Row 2 — Email + Phone */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <InputField
                    label="Email Address"
                    icon={<MailIcon />}
                    error={errors.email?.message}
                    inputProps={{
                      type: "email",
                      placeholder: "Enter email address",
                      ...register("email", profileValidationRules.email), // ← from external config
                    }}
                  />
                  <InputField
                    label="Phone Number"
                    icon={<PhoneIcon />}
                    error={errors.contactNo?.message}
                    inputProps={{
                      type: "tel",
                      placeholder: "+1 (555) 000-0000",
                      ...register("contactNo", profileValidationRules.contactNo), // ← from external config
                    }}
                  />
                </div>

                {/* Row 3 — Office Address */}
                <div className="mb-8">
                  <InputField
                    label="Office Address"
                    icon={<MapPinIcon />}
                    error={errors.officeAddress?.message}
                    multiline
                    inputProps={{
                      placeholder: "Enter office address",
                      ...register("officeAddress", profileValidationRules.officeAddress), // ← from external config
                    }}
                  />
                </div>

                {/* Footer */}
                <div className="flex justify-end items-center gap-3">
                  {saved && (
                    <span className="text-[12px] text-emerald-600 font-medium flex items-center gap-1 mr-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                      </svg>
                      Changes saved!
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="px-6 py-2.5 rounded-lg border border-[#B88F5F] bg-white
                               text-[#B88F5F] text-[13px] font-medium cursor-pointer
                               transition-colors hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!isDirty || updateLoading}
                    className={[
                      "flex items-center gap-2 px-6 py-2.5 rounded-lg text-white",
                      "text-[13px] font-medium cursor-pointer border-none transition-all",
                      (isDirty && !updateLoading)
                        ? "bg-[#b8924a] hover:bg-[#a07840] shadow-sm"
                        : "bg-[#b8924a]/50 cursor-not-allowed",
                    ].join(" ")}
                  >
                    {updateLoading ? (
                      <span className="w-4 h-4 rounded-full border-2 border-slate-200 border-t-white animate-spin" />
                    ) : (
                      <SaveIcon />
                    )}
                    {updateLoading ? "Saving..." : "Save Changes"}
                  </button>
                </div>

              </form>
            )}
          </div>
        </main>
      </div>
    </>
  );
}