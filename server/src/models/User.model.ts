import { Schema, model, Document, Types } from "mongoose";
import bcrypt from "bcryptjs";

/* ================= INTERFACE ================= */
export interface IUser extends Document {
  userName?: string;
  role: Types.ObjectId;
  profileId: Types.ObjectId;
  password: string;
  officeAddress?: string;
  isVerified: boolean;
  isActive: boolean;
  lastLogin?: Date;

  comparePassword(enteredPassword: string): Promise<boolean>;
}

/* ================= SCHEMA ================= */
const userSchema = new Schema<IUser>(
  {
    userName: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
      match: /^[a-zA-Z0-9_]+$/, // letters, numbers, underscore
    },
    role: {
      type: Schema.Types.ObjectId,
      ref: "Role",
      required: true,
    },
    profileId: {
      type: Schema.Types.ObjectId,
      ref: "Profile",
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },
    officeAddress: {
      type: String,
      trim: true,
      maxlength: 250,
    },
    isVerified: { type: Boolean, default: false }, // set to true after OTP verification
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

/* ================= PASSWORD HASHING ================= */
userSchema.pre<IUser>("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

/* ================= METHODS ================= */
userSchema.methods.comparePassword = function (enteredPassword: string) {
  return bcrypt.compare(enteredPassword, this.password);
};

/* ================= INDEXES ================= */
// userSchema.index({ userName: 1 }, { unique: true, sparse: true });
// userSchema.index({ profileId: 1 });

export default model<IUser>("User", userSchema);