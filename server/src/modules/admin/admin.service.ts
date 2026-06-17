import User from "../../models/User.model";
import Profile, { IProfile } from "../../models/Profile.model";
import Role from "../../models/Role.model";
import { AppError } from "../../utils/appError";
import { HTTP_STATUS } from "../../constants";
import mongoose from "mongoose";

export interface AdminInput {
  fullName: string;
  companyName: string;
  email: string;
  contactNo: string;
  officeAddress: string;
  password: string;
  country: string;
  businessType: string;
}

// ================= CREATE ADMIN =================
export class AdminService {
  static async createAdmin(input: AdminInput) {
    // Check if admin profile already exists
    const existingProfile = await Profile.findOne({ email: input.email });
    if (existingProfile) {
      throw new AppError(
        "Admin profile already exists",
        HTTP_STATUS.BAD_REQUEST,
        "ADMIN_ALREADY_EXISTS"
      );
    }

    // Fetch the admin role
    const adminRole = await Role.findOne({ name: "ADMIN" });
    if (!adminRole) {
      throw new AppError(
        "Admin role not found",
        HTTP_STATUS.BAD_REQUEST,
        "ADMIN_ROLE_NOT_FOUND"
      );
    }

    const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(input.password)) {
      throw new AppError(
        "Password must be at least 8 characters, include 1 uppercase letter and 1 number",
        HTTP_STATUS.BAD_REQUEST,
        "INVALID_PASSWORD"
      );
    }

    // Create Profile
    const profile = await Profile.create({
      fullName: input.fullName,
      companyName: input.companyName,
      email: input.email,
      contactNo: input.contactNo,
      businessType: input.businessType,
      country: input.country
    });

    // Create admin user
    const adminUser = await User.create({
      userName: input.email.split('@')[0], // Default username
      password: input.password,
      role: adminRole._id,
      profileId: profile._id,
      officeAddress: input.officeAddress,
      isVerified: true,
      isActive: true,
    });

    // Exclude password safely
    const { password, ...userWithoutPassword } = adminUser.toObject();

    return { user: userWithoutPassword, profile };
  }

  // ================= GET ADMIN PROFILE =================
  static async getAdminProfile(userId: string) {
    const user = await User.findById(userId).populate("profileId");
    if (!user || !user.profileId)
      throw new AppError(
        "Profile not found",
        HTTP_STATUS.NOT_FOUND,
        "PROFILE_NOT_FOUND"
      );
    return {
      ...(user.profileId as any).toObject(),
      officeAddress: user.officeAddress
    };
  }

  // ================= UPDATE ADMIN PROFILE =================
    static async updateAdminProfile(userId: string, data: any) {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError("User not found", HTTP_STATUS.NOT_FOUND, "USER_NOT_FOUND");
    }

    // Update office address if provided
    if (data.officeAddress) {
      user.officeAddress = data.officeAddress;
      await user.save();
    }

    // Only include fields other than officeAddress
    const profileData: any = { ...data };
    delete profileData.officeAddress;

    let profile;

    if (Object.keys(profileData).length > 0) {
      // Fetch the profile first to use its existing country for validation
      profile = await Profile.findById(user.profileId);
      if (!profile) {
        throw new AppError(
          "Profile not found",
          HTTP_STATUS.NOT_FOUND,
          "PROFILE_NOT_FOUND"
        );
      }

      // Update each field manually to ensure validators work
      for (const key of Object.keys(profileData)) {
        (profile as any)[key] = profileData[key];
      }

      await profile.save(); // runValidators will use existing country
    } else {
      profile = await Profile.findById(user.profileId);
    }

    // Update email separately on User
    if (data.emailAddress) {
      await User.findByIdAndUpdate(userId, { email: data.emailAddress });
    }

    return {
      ...(profile as any).toObject(),
      officeAddress: user.officeAddress
    };
  }
}