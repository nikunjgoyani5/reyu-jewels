import multer from "multer";
import cloudinary from "../config/cloudinary.config";
import { AppError } from "../utils/appError";
import { HTTP_STATUS, ErrorCode } from "../constants";

// memory storage
const storage = multer.memoryStorage();

const fileFilter = (req: any, file: Express.Multer.File, cb: any) => {

  const allowedTypes = [
    "text/csv",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/octet-stream",
  ];

  const allowedExts = ["csv", "xls", "xlsx"];
  const ext = file.originalname.split(".").pop()?.toLowerCase();

  if (
    (file.mimetype && allowedTypes.includes(file.mimetype)) ||
    (ext && allowedExts.includes(ext))
  ) {
    cb(null, true);
  } else {
    cb(
      new AppError(
        "Only CSV, XLS or XLSX allowed",
        HTTP_STATUS.BAD_REQUEST,
        ErrorCode.BAD_REQUEST
      )
    );
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 20 * 1024 * 1024 },
}).single("file");

export const uploadImportFile = async (req: any, res: any, next: any) => {
  try {
    await new Promise<void>((resolve, reject) => {
      upload(req, res, (err: any) => {
        if (err) return reject(err);
        if (!req.file)
          return reject(
            new AppError(
              "No file uploaded",
              HTTP_STATUS.BAD_REQUEST,
              ErrorCode.BAD_REQUEST
            )
          );
        resolve();
      });
    });

    const fileBuffer = req.file.buffer;
    const originalName = req.file.originalname;
    const ext = originalName.split(".").pop()?.toLowerCase();


    const result = await new Promise<any>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "reyu-jewels/imports",
          resource_type: "raw", // required for Excel
          use_filename: true,
          unique_filename: false,
          public_id: `${Date.now()}-${originalName.replace(`.${ext}`, "")}`,
          format: ext // ⭐ ensures .xlsx / .csv preserved
        },
        (error, result) => {
          if (error) {
            console.error("Cloudinary Upload Error:", error);
            return reject(error);
          }

          console.log("Cloudinary Upload Success:", result?.secure_url);
          resolve(result);
        }
      );

      stream.end(fileBuffer);
    });

    // attach cloudinary url to file
    req.file.cloudinaryUrl = result.secure_url;
    req.file.cloudinaryPublicId = result.public_id;

    console.log("Stored File URL:", result.secure_url);

    next();
  } catch (error: any) {
    console.error("Upload Middleware Error:", error);

    next(
      new AppError(
        error.message || "Upload failed",
        HTTP_STATUS.BAD_REQUEST,
        ErrorCode.BAD_REQUEST
      )
    );
  }
};