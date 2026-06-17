import { type RegisterOptions } from "react-hook-form";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ProfileFormData {
  fullName: string;
  companyName: string;
  email: string;
  contactNo: string;
  officeAddress: string;
}

// ─── Default Values ───────────────────────────────────────────────────────────

export const profileDefaultValues: ProfileFormData = {
  fullName: "",
  companyName: "",
  email: "",
  contactNo: "",
  officeAddress: "",
};

// ─── Validation Rules ─────────────────────────────────────────────────────────

// Each key is typed with both the form type AND the specific field name
// so RHF's `deps` field resolves correctly to the union of field names.
export const profileValidationRules: {
  [K in keyof ProfileFormData]: RegisterOptions<ProfileFormData, K>;
} = {
  fullName: {
    required: "Full name is required",
    minLength: {
      value: 2,
      message: "Name must be at least 2 characters",
    },
    maxLength: {
      value: 100,
      message: "Name must be less than 100 characters",
    },
  },

  companyName: {
    required: "Company name is required",
    minLength: {
      value: 2,
      message: "Company name must be at least 2 characters",
    },
    maxLength: {
      value: 150,
      message: "Company name must be less than 150 characters",
    },
  },

  email: {
    required: "Email address is required",
    pattern: {
      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
      message: "Please enter a valid email address",
    },
  },

  contactNo: {
    required: "Phone number is required",
    pattern: {
      value: /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]{6,14}$/,
      message: "Please enter a valid phone number",
    },
  },

  officeAddress: {
    required: "Office address is required",
    minLength: {
      value: 10,
      message: "Please enter a complete address",
    },
    maxLength: {
      value: 300,
      message: "Address must be less than 300 characters",
    },
  },
};

// ─── Mock API ─────────────────────────────────────────────────────────────────

export const fetchUserProfile = (): Promise<ProfileFormData> =>
  new Promise((resolve) =>
    setTimeout(
      () =>
        resolve({
          fullName: "Alex Sterling",
          companyName: "Sterling Diamonds & Co.",
          email: "alex.sterling@sterlingdiamonds.com",
          contactNo: "+1 (555) 234-5678",
          officeAddress:
            "123 Diamond District, 5th Avenue, Suite 402, New York, NY 10036",
        }),
      800
    )
  );