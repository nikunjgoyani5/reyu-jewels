import { Schema, model, Document, Types } from "mongoose";
import bcrypt from "bcryptjs";

export interface IOtpLog extends Document {
  user: Types.ObjectId;
  otp: string;
  isUsed: boolean;
  expiresAt: Date;
  markUsed(): Promise<IOtpLog>;
  compareOtp(enteredOtp: string): Promise<boolean>;
}

const otpLogSchema = new Schema<IOtpLog>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    otp: { type: String, required: true, select: false },
    isUsed: { type: Boolean, default: false },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

/* ================= OTP HASHING ================= */
otpLogSchema.pre<IOtpLog>("save", async function () {
  if (!this.isModified("otp")) return;
  const salt = await bcrypt.genSalt(10);
  this.otp = await bcrypt.hash(this.otp, salt);
});

/* ================= METHODS ================= */
otpLogSchema.methods.markUsed = function () {
  this.isUsed = true;
  return this.save();
};

otpLogSchema.methods.compareOtp = function (enteredOtp: string) {
  return bcrypt.compare(enteredOtp, this.otp);
};

export default model<IOtpLog>("OtpLog", otpLogSchema);