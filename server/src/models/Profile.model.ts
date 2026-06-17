import { Schema, model, Document, Types } from "mongoose";
import validator from "validator";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { countries, Country } from "../constants/countries";
import { BusinessType } from "./constant";

/* ================= INTERFACE ================= */
export interface IProfile extends Document {
    fullName: string;
    companyName?: string;
    email: string;
    contactNo: string;
    businessType: BusinessType;
    country: string;
}

/* ================= SCHEMA ================= */
const profileSchema = new Schema<IProfile>(
    {
        fullName: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
            match: /^[a-zA-Z\s-]+$/,
        },
        companyName: {
            type: String,
            trim: true,
            maxlength: 150,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            validate: {
                validator: (value: string) =>
                    validator.isEmail(value, { allow_utf8_local_part: false, require_tld: true }),
                message: "Invalid email format",
            },
        },
        contactNo: {
            type: String,
            required: true,
            unique: true,
            validate: {
                validator: function (this: any, value: string) {
                    if (!this.country) return false;
                    const countryObj = countries.find(
                        (c: Country) => c.name.toLowerCase() === this.country.toLowerCase()
                    );
                    if (!countryObj) return false;
                    const phone = parsePhoneNumberFromString(value, countryObj.iso as any);
                    return phone ? phone.isValid() && phone.country === countryObj.iso : false;
                },
                message: "Invalid phone number for the selected country",
            },
        },
        businessType: {
            type: String,
            enum: Object.values(BusinessType),
            required: true,
        },
        country: {
            type: String,
            required: true,
            trim: true,
            validate: {
                validator: (value: string) =>
                    countries.some((c: Country) => c.name.toLowerCase() === value.toLowerCase()),
                message: (props) => `"${props.value}" is not a valid country`,
            },
        },
    },
    { timestamps: true }
);

/* ================= INDEXES ================= */
// profileSchema.index({ email: 1 });
// profileSchema.index({ contactNo: 1 });

export default model<IProfile>("Profile", profileSchema);
