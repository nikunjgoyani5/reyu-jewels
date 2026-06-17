// types/express.d.ts
import { IUser } from "../models/User.model";
import { Types } from "mongoose";

declare global {
  namespace Express {
    interface Request {
      // Make user required after authentication middleware runs
      user: IUser & { _id: Types.ObjectId };
    }
  }
}