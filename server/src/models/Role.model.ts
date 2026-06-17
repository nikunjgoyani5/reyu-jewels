import { Schema, model, Document } from "mongoose";

export interface IRole extends Document {
  name: "CLIENT" | "ADMIN";  // Only these two roles allowed
  description?: string;
}

const roleSchema = new Schema<IRole>(
  {
    name: {
      type: String,
      required: true,           // Makes role mandatory
      unique: true,
      enum: ["CLIENT", "ADMIN"], // Only these two allowed
      trim: true,
    },
    description: {
      type: String,
    },
  },
  { timestamps: true }
);

export default model<IRole>("Role", roleSchema);