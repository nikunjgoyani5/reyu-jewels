import mongoose from "mongoose";
import { ImportSession } from "../../models/ImportSession.model";
import { ImportChunk } from "../../models/ImportChunk.model";
import { DataPreview } from "../../models/DataPreview.model";
import Diamond from "../../models/Diamond.model";
import diamondFieldsJson from "../../constants/diamondFields.json";

import { parseExcelFile } from "../../utils/excelParser";
import { createChunks } from "../../utils/chunkHelper";
import { mapExcelToDiamond } from "../../utils/diamondMapper";
import { generateFileHash } from "../../utils/hashGenerator";

import { ImportStatus, ChunkStatus } from "../../models/constant";
import { AppError } from "../../utils/appError";
import { HTTP_STATUS } from "../../constants/index";

const CHUNK_SIZE = 100;
const KNOWN_FIELDS = diamondFieldsJson.knownFields;

const useTransaction = process.env.NODE_ENV === "production";

export class DiamondImportService {

  static async uploadDiamondFile(
    filePathOrBuffer: string | Buffer,
    filename: string,
    fileUrl: string,
    fileSize: number,
    growthType: string
  ) {
    const fileHash = generateFileHash(filePathOrBuffer);

    const existingSession = await ImportSession.findOne({ fileHash });

    if (existingSession) {
      if (existingSession.status === ImportStatus.PROCESSING) {
        await ImportChunk.deleteMany({ importSession: existingSession._id });
        await DataPreview.deleteMany({ importSession: existingSession._id });
        await ImportSession.deleteOne({ _id: existingSession._id });
      } else if (
        existingSession.status === ImportStatus.PREVIEW_READY ||
        existingSession.status === ImportStatus.IMPORTED
      ) {
        throw new AppError(
          "File with this stock has already been imported or is ready for import",
          HTTP_STATUS.CONFLICT,
          "FILE_ALREADY_IMPORTED"
        );
      }
    }

    const rows = parseExcelFile(filePathOrBuffer);

    if (!rows || rows.length === 0) {
      throw new AppError("File is empty or has no valid records", 400, "EMPTY_FILE");
    }

    const session = await ImportSession.create({
      filename,
      fileUrl,
      fileHash,
      fileSize,
      growthType,
      totalRecords: rows.length,
      status: ImportStatus.PROCESSING
    });

    const chunks = createChunks(rows, CHUNK_SIZE);
    const seenCertificateNumbers = new Set<string>();

    const allCertNumbers = rows
      .map((r: any) =>
        r["Report Number"] ? String(r["Report Number"]).trim() : ""
      )
      .filter((v: string) => v !== "");

    const existingDiamonds = await Diamond.find(
      { "data.certificateNumber": { $in: allCertNumbers } },
      { "data.certificateNumber": 1 }
    );

    const existingCertSet = new Set(
      existingDiamonds.map((d: any) => d.data.certificateNumber)
    );

    for (let i = 0; i < chunks.length; i++) {
      const chunkRows = chunks[i];

      const chunk = await ImportChunk.create({
        importSession: session._id,
        chunkNumber: i + 1,
        totalRecords: chunkRows.length,
        processedRecords: 0,
        failedRecords: 0,
        status: ChunkStatus.PROCESSING,
        startedAt: new Date()
      });

      let processedRecords = 0;
      let failedRecords = 0;

      for (const row of chunkRows) {

        const processed = mapExcelToDiamond(row, KNOWN_FIELDS, growthType);

        // ✅ FIX: Ensure certificateNumber ALWAYS exists
        let certNumber = processed.data?.certificateNumber;

        if (!certNumber || certNumber.trim() === "") {
          certNumber = `NC-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

          // Inject into mapped data
          processed.data.certificateNumber = certNumber;
        }

        let duplicateInFile = false;

        if (certNumber) {
          if (seenCertificateNumbers.has(certNumber)) {
            duplicateInFile = true;
          } else {
            seenCertificateNumbers.add(certNumber);
          }
        }

        const dbDuplicate = certNumber && existingCertSet.has(certNumber);

        const isValid =
          processed.isValid &&
          !duplicateInFile &&
          !dbDuplicate &&
          certNumber !== "";

        const errors: string[] = [...processed.validationErrors];

        // Keep error visibility (but won't break insert now)
        if (!processed.data?.certificateNumber) {
          errors.push("Certificate number was missing and auto-generated");
        }

        if (duplicateInFile) {
          errors.push(`Duplicate certificate in file: ${certNumber}`);
        }

        if (dbDuplicate) {
          errors.push(`Certificate exists in DB: ${certNumber}`);
        }

        const mappedData = {
          data: processed.data,
          additionalData: processed.additionalData
        };

        await DataPreview.create({
          importSession: session._id,
          chunkNumber: chunk.chunkNumber,
          certificateNumber: certNumber, // ✅ always present
          rawData: row,
          mappedData,
          isValid,
          validationErrors: errors
        });

        if (isValid) processedRecords++;
        else failedRecords++;
      }

      chunk.processedRecords = processedRecords;
      chunk.failedRecords = failedRecords;

      chunk.status =
        failedRecords > 0 ? ChunkStatus.PARTIAL : ChunkStatus.COMPLETED;

      chunk.completedAt = new Date();

      await chunk.save();
    }

    const totalValid = await DataPreview.countDocuments({
      importSession: session._id,
      isValid: true
    });

    const totalFailed = await DataPreview.countDocuments({
      importSession: session._id,
      isValid: false
    });

    session.processedRecords = totalValid;
    session.failedRecords = totalFailed;
    session.status = ImportStatus.PREVIEW_READY;
    session.previewCompletedAt = new Date();

    await session.save();

    return session;
  }

  static async getPreview(
    sessionId: string,
    page: number = 1,
    limit: number = 200,
    filterValid?: boolean
  ) {

    const session = await ImportSession.findById(sessionId);

    if (!session) {
      throw new AppError("Import session not found", 404, "IMPORT_SESSION_NOT_FOUND");
    }

    const allowedStatuses = [ImportStatus.PREVIEW_READY, ImportStatus.PROCESSING];

    if (!allowedStatuses.includes(session.status)) {
      throw new AppError(
        "Preview not ready. Session status: " + session.status,
        400,
        "PREVIEW_NOT_READY"
      );
    }

    const query: any = { importSession: sessionId };

    if (filterValid !== undefined) {
      query.isValid = filterValid;
    }

    const skip = (page - 1) * limit;

    const [preview, total] = await Promise.all([
      DataPreview.find(query)
        .sort({ chunkNumber: 1, certificateNumber: 1 })
        .skip(skip)
        .limit(limit)
        .select("-rawData"),
      DataPreview.countDocuments(query)
    ]);

    const [validCount, invalidCount] = await Promise.all([
      DataPreview.countDocuments({ importSession: sessionId, isValid: true }),
      DataPreview.countDocuments({ importSession: sessionId, isValid: false })
    ]);

    return {
      data: preview,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      summary: {
        valid: validCount,
        invalid: invalidCount,
        total: validCount + invalidCount
      },
      session
    };
  }

  static async confirmImport(sessionId: string) {

    const dbSession = useTransaction ? await mongoose.startSession() : null;

    if (dbSession) dbSession.startTransaction();

    const importSession = await ImportSession.findById(sessionId);

    if (!importSession) {
      throw new AppError("Import session not found", 404, "IMPORT_SESSION_NOT_FOUND");
    }

    if (importSession.isImported) {
      throw new AppError("This session has already been imported", 400, "ALREADY_IMPORTED");
    }

    if (importSession.status !== ImportStatus.PREVIEW_READY) {
      throw new AppError(
        "Session is not ready for import. Current status: " + importSession.status,
        400,
        "NOT_READY_FOR_IMPORT"
      );
    }

    const chunks = await ImportChunk
      .find({ importSession: sessionId })
      .sort({ chunkNumber: 1 });

    let totalInserted = 0;
    let totalFailed = 0;

    for (const chunk of chunks) {

      const previews = await DataPreview.find({
        importSession: sessionId,
        chunkNumber: chunk.chunkNumber,
        isValid: true
      });

      const diamonds = previews
        .map((p: any) => p.mappedData)
        .filter((d: any) => d && Object.keys(d).length > 0);

      let inserted = 0;

      if (diamonds.length > 0) {

        const insertedDocs = await Diamond.insertMany(
          diamonds,
          {
            ordered: false,
            ...(dbSession ? { session: dbSession } : {})
          }
        );

        inserted = insertedDocs.length;

        const previewIds = previews.slice(0, inserted).map(p => p._id);

        await DataPreview.deleteMany(
          { _id: { $in: previewIds } },
          dbSession ? { session: dbSession } : {}
        );
      }

      const failed = chunk.totalRecords - inserted;

      totalInserted += inserted;
      totalFailed += failed;

      chunk.processedRecords = inserted;
      chunk.failedRecords = failed;

      chunk.status =
        failed > 0 ? ChunkStatus.PARTIAL : ChunkStatus.COMPLETED;

      chunk.completedAt = new Date();

      await chunk.save(dbSession ? { session: dbSession } : {});
    }

    importSession.processedRecords = totalInserted;
    importSession.failedRecords = totalFailed;
    importSession.status = ImportStatus.IMPORTED;
    importSession.completedAt = new Date();
    importSession.isImported = true;

    await importSession.save(dbSession ? { session: dbSession } : {});

    if (dbSession) {
      await dbSession.commitTransaction();
      dbSession.endSession();
    }

    return {
      totalInserted,
      totalFailed,
      totalChunks: chunks.length
    };
  }

  static async getSessionDetails(sessionId: string) {

    const session = await ImportSession.findById(sessionId);

    if (!session) {
      throw new AppError(
        "Import session not found",
        404,
        "IMPORT_SESSION_NOT_FOUND"
      );
    }

    const chunks = await ImportChunk
      .find({ importSession: sessionId })
      .sort({ chunkNumber: 1 });

    let valid = 0;
    let invalid = 0;

    if (session.isImported) {

      // After import → trust chunk data
      valid = chunks.reduce((sum, c) => sum + (c.processedRecords || 0), 0);
      invalid = chunks.reduce((sum, c) => sum + (c.failedRecords || 0), 0);

    } else {

      // During preview → trust DataPreview
      const [validCount, invalidCount] = await Promise.all([
        DataPreview.countDocuments({ importSession: sessionId, isValid: true }),
        DataPreview.countDocuments({ importSession: sessionId, isValid: false })
      ]);

      valid = validCount;
      invalid = invalidCount;
    }

    const total = valid + invalid;

    return {
      session: {
        _id: session._id,
        filename: session.filename,
        fileUrl: session.fileUrl,
        fileSize: session.fileSize,
        totalRecords: session.totalRecords,
        processedRecords: valid,
        failedRecords: invalid,
        status: session.status,
        isImported: session.isImported,
        startedAt: session.startedAt,
        previewCompletedAt: session.previewCompletedAt,
        completedAt: session.completedAt,
        createdAt: session.createdAt,
        updatedAt: session.updatedAt
      },

      chunks: chunks.map(chunk => ({
        chunkNumber: chunk.chunkNumber,
        totalRecords: chunk.totalRecords,
        processedRecords: chunk.processedRecords,
        failedRecords: chunk.failedRecords,
        status: chunk.status,
        errorMessage: chunk.errorMessage,
        startedAt: chunk.startedAt,
        completedAt: chunk.completedAt
      })),

      summary: {
        valid,
        invalid,
        total
      }
    };
  }
  static async cancelImport(sessionId: string) {

    const dbSession = useTransaction ? await mongoose.startSession() : null;

    if (dbSession) dbSession.startTransaction();

    const session = await ImportSession.findById(sessionId);

    if (!session) {
      throw new AppError("Import session not found", 404, "IMPORT_SESSION_NOT_FOUND");
    }

    if (session.isImported) {
      throw new AppError("Cannot cancel imported session", 400, "CANNOT_CANCEL_IMPORTED");
    }

    session.status = ImportStatus.CANCELLED;

    await session.save(dbSession ? { session: dbSession } : {});

    await ImportChunk.updateMany(
      { importSession: sessionId },
      {
        status: ChunkStatus.FAILED,
        errorMessage: "Import cancelled by admin"
      },
      dbSession ? { session: dbSession } : {}
    );

    await DataPreview.deleteMany(
      { importSession: sessionId },
      dbSession ? { session: dbSession } : {}
    );

    if (dbSession) {
      await dbSession.commitTransaction();
      dbSession.endSession();
    }

    return { message: "Import cancelled successfully" };
  }

  static async getImportHistory(
    page: number = 1,
    limit: number = 20,
    status?: string
  ) {

    const query: any = {};

    if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;

    const [sessions, total] = await Promise.all([
      ImportSession.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      ImportSession.countDocuments(query)
    ]);

    return {
      data: sessions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };

  }

}