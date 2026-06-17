import mongoose from "mongoose";
import config from "./env";
import logger from "../utils/logger";

export const connectDB = async () => {
  try {
    await mongoose.connect(config.mongodb.url);
    logger.info("MongoDB connected successfully");

    // Listen for disconnection
    mongoose.connection.on("disconnected", () => {
      logger.warn("MongoDB disconnected");
    });

    // Optional: listen for errors after initial connection
    mongoose.connection.on("error", (err) => {
      logger.error("MongoDB connection error: %O", err);
    });

  } catch (error) {
    logger.error("MongoDB initial connection failed: %O", error);
    process.exit(1); // stop server if DB fails
  }
};