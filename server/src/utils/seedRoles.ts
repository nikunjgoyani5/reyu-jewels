import Role from "../models/Role.model";
import User from "../models/User.model";
import Profile from "../models/Profile.model";
import { BusinessType } from "../models/constant";
import logger from "./logger";

/**
 * Seed default roles if they don't exist
 */
export const seedRoles = async () => {
    try {
        const rolesToSeed = [
            { name: "CLIENT", description: "Default customer role" },
            { name: "ADMIN", description: "System administrator role" },
        ];

        for (const roleData of rolesToSeed) {
            const roleExists = await Role.findOne({ name: roleData.name });
            if (!roleExists) {
                await Role.create(roleData);
                logger.info(`Role seeded: ${roleData.name}`);
            }
        }
    } catch (error) {
        logger.error("Error seeding roles: %O", error);
        throw error; // Rethrow to handle in seedDatabase
    }
};

/**
 * Seed default admin if it doesn't exist
 */
export const seedAdmin = async () => {
    try {
        const adminEmail = "admin@reyujewels.com";
        const adminPassword = "ReyuAdmin@123";

        // Check if admin profile already exists
        const existingProfile = await Profile.findOne({ email: adminEmail });
        if (existingProfile) {
            // Check if user also exists
            const existingUser = await User.findOne({ profileId: existingProfile._id });
            if (existingUser) {
                logger.debug("Default admin already exists");
                return;
            }
        }

        // Fetch the admin role
        const adminRole = await Role.findOne({ name: "ADMIN" });
        if (!adminRole) {
            logger.warn("Admin role not found, skipping admin seeding");
            return;
        }

        // Create Profile
        const profile = await Profile.create({
            fullName: "System Admin",
            companyName: "Reyu Jewels",
            email: adminEmail,
            contactNo: "+919999999999", // Placeholder valid-format number
            businessType: BusinessType.OTHER,
            country: "India"
        });

        // Create admin user
        await User.create({
            userName: "admin",
            password: adminPassword,
            role: adminRole._id,
            profileId: profile._id,
            officeAddress: "335, Silverstone Arcade, Katargam, Surat, Gujarat, India",
            isVerified: true,
            isActive: true,
        });

        logger.info("Default admin seeded: admin@reyujewels.com");
    } catch (error) {
        logger.error("Error seeding admin: %O", error);
    }
};

/**
 * Main seed function for database
 */
export const seedDatabase = async () => {
    try {
        await seedRoles();
        await seedAdmin();
    } catch (error) {
        logger.error("Error during database seeding: %O", error);
    }
};

