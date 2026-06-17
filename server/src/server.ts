import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/db";
import config from "./config/env";
import logger from "./utils/logger";
import { globalErrorHandler } from "./middlewares/globalError.middleware";
import { requestLogger } from "./middlewares/logger.middleware";
import indexRouter from "./routes/index.routes";
import { seedDatabase } from "./utils/seedRoles";
connectDB(); // Connect to MongoDB

const app = express();

// Middleware
app.use(cors({
  origin: [ config.clientUrl || "http://localhost:5173"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json());
app.use(cookieParser());
app.use(requestLogger);

app.use("/api", indexRouter);
app.use(globalErrorHandler); // Global error handling middleware

app.listen(config.port, () => {
  logger.info(`Server running on port ${config.port}`);
  seedDatabase();
});