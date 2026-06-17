import crypto from "crypto";

// Accepts either a Buffer (recommended) or a file path
export const generateFileHash = (file: Buffer | string) => {
  let fileBuffer: Buffer;

  if (Buffer.isBuffer(file)) {
    // If the input is already a buffer, use it directly
    fileBuffer = file;
  } else {
    // If the input is a local file path
    const fs = require("fs");
    fileBuffer = fs.readFileSync(file);
  }

  const hash = crypto
    .createHash("sha256")
    .update(fileBuffer)
    .digest("hex");

  return hash;
};