import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
} from "react";
import { useSelector, useDispatch } from "react-redux";
import type { DragEvent, ChangeEvent } from "react";
import { type StockItem, type StockStatus } from "./stockInventory.types";
import { type RootState } from "../../../redux/store";
import { fetchPreviewChunkRequest, confirmImportRequest, cancelImportRequest } from "../../../redux/diamond/diamondSlice";
import StockTable from "./StockTable";
import uploadexcelimage from "../../../assets/admin images/excelupload.png";
import { DIAMOND_TYPES } from "../../../utils/constants/Stockformoptions";

// ─── Constants ────────────────────────────────────────────────────────────────

const ACCEPTED_FORMATS = [".csv", ".xls", ".xlsx"];
const ACCEPTED_MIME = [
  "text/csv",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];
const PAGE_SIZE = 10;

// ─── Icons ────────────────────────────────────────────────────────────────────

const CloseIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
  </svg>
);

const SpinnerIcon = () => (
  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
  </svg>
);

const ExcelIllustration = () => (
  <div className="relative flex items-center justify-center w-20 h-20">
    <img src={uploadexcelimage} alt="upload excel" />
  </div>
);

// ─── Types ────────────────────────────────────────────────────────────────────

interface ImportExcelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (file: File, data: StockItem[], growthType: string) => void;
}

type UploadState = "idle" | "dragging" | "parsing" | "preview" | "error";

// ─── Component ────────────────────────────────────────────────────────────────

export default function ImportExcelModal({ isOpen, onClose, onImport }: ImportExcelModalProps) {
  const {
    loading: isUploading,
    error: reduxError,
    errorDetails: reduxErrorDetails,
    isParsing,
    previewData,
    sessionId,
    previewTotalRecords,
    processedRecords,
    failedRecords,
    isConfirming,
    isCanceling
  } = useSelector((state: RootState) => state.diamond);
  const dispatch = useDispatch();

  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [fileToUpload, setFileToUpload] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [growthType, setGrowthType] = useState<string>("");

  const [allRows, setAllRows] = useState<StockItem[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Track latest state for IntersectionObserver
  const latest = useRef({ allRows, page, loadingMore, sessionId, previewTotalRecords });
  useEffect(() => { latest.current = { allRows, page, loadingMore, sessionId, previewTotalRecords }; });

  // ── Reset on close ───────────────────────────────────────────────────────

  useEffect(() => {
    if (!isOpen) {
      const t = setTimeout(() => {
        setUploadState("idle");
        setFileToUpload(null);
        setFileName("");
        setErrorMsg("");
        setGrowthType("");
        setAllRows([]);
        setPage(1);
      }, 200);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  useEffect(() => {
    if (reduxError) {
      setUploadState("error");
      setErrorMsg(reduxError);
    }
  }, [reduxError]);

  useEffect(() => {
    if (isParsing) {
      setUploadState("parsing");
    }
  }, [isParsing]);

  useEffect(() => {
    if (previewData && previewData.length > 0) {
      setAllRows((prevRows) => {
        // If Redux has less items than we hold, it's a fresh session/reset, so remap from scratch
        if (previewData.length <= prevRows.length && prevRows.length > 0) {
          // We might just be returning the same, but let's be safe and map the whole thing if it shrank
          if (previewData.length === prevRows.length) return prevRows;
        }

        // Map only the strictly new incoming elements
        const newlyAddedItems = previewData.slice(prevRows.length);
        const mappedChunk: StockItem[] = newlyAddedItems.map((row: any) => {
          const mData = row.mappedData?.data || {};
          return {
            id: row._id || `temp-${Math.random()}`,
            stoneId: mData.stoneId || "-",
            shape: mData.shape || "-",
            carat: mData.carat ? String(mData.carat) : "-",
            color: mData.whiteColor || mData.fancyPrimaryColor || "-",
            clarity: mData.clarity || "-",
            pricePerCt: mData.pricePerCt || 0,
            status: mData.availabilityStatus as StockStatus || "Available",
          };
        });

        return [...prevRows, ...mappedChunk];
      });

      setUploadState("preview");
      setLoadingMore(false); // Finished loading chunk
    }
  }, [previewData]);

  // ── IntersectionObserver — load next page when sentinel enters view ───────

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        const { allRows, page, loadingMore, sessionId, previewTotalRecords } = latest.current;

        // Prevent next load if already loading, OR if we've received all records the server claims exist
        if (loadingMore || allRows.length >= previewTotalRecords) return;

        if (sessionId) {
          setLoadingMore(true);
          const next = page + 1;
          setPage(next);
          dispatch(fetchPreviewChunkRequest({ sessionId, page: next, limit: 200 }));
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [uploadState]);

  // ── File validation ──────────────────────────────────────────────────────

  const validateFile = (file: File): boolean => {
    const ext = "." + file.name.split(".").pop()?.toLowerCase();
    if (!ACCEPTED_FORMATS.includes(ext) && !ACCEPTED_MIME.includes(file.type)) {
      setErrorMsg("Invalid format. Please upload .csv, .xls, or .xlsx");
      setUploadState("error");
      return false;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg("File exceeds 10MB limit.");
      setUploadState("error");
      return false;
    }
    return true;
  };

  // ── Process file ─────────────────────────────────────────────────────────

  const processFile = useCallback((file: File) => {
    if (!growthType) {
      setErrorMsg("Please select a growth type first.");
      setUploadState("error");
      return;
    }
    if (!validateFile(file)) return;
    setFileToUpload(file);
    setFileName(file.name);
    setUploadState("parsing");

    // Trigger API physically right away
    onImport(file, [], growthType);
  }, [growthType, onImport, onClose]);

  // ── Drag & drop ──────────────────────────────────────────────────────────

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => { e.preventDefault(); setUploadState("dragging"); };
  const handleDragLeave = () => { if (uploadState === "dragging") setUploadState("idle"); };
  const handleDrop = (e: DragEvent<HTMLDivElement>) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) processFile(f); };
  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (f) processFile(f); e.target.value = ""; };

  const handleImport = () => {
    if (sessionId) {
      dispatch(confirmImportRequest(sessionId));
    }
  };

  const handleCancel = () => {
    // If there is an active session, inform backend we are throwing it away and close. Otherwise just close.
    if (sessionId) {
      dispatch(cancelImportRequest(sessionId));
    }
    onClose();
  };

  // Listen for confirmation completion to close the modal
  useEffect(() => {
    // If Redux success flag returns and it was formerly confirming, let's close.
    // Easiest is to wait if sessionId zeroes out cleanly or we can just rely on StockInventory doing standard re-renders.
    // But let's check explicit confirmation action finished via our global saga
  }, [isConfirming]);

  if (!isOpen) return null;

  const hasPreview = uploadState === "preview" && previewData && previewData.length > 0;
  const allLoaded = allRows.length >= previewTotalRecords;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        style={{ width: "100%", maxWidth: "65%", maxHeight: "95vh", fontFamily: "'Poppins', sans-serif" }}
      >
        {/* ── Header ── */}
        <div className="px-8 pt-7 pb-5 flex items-start justify-between shrink-0">
          <div>
            <h2 className="text-[18px] font-bold text-slate-800 leading-tight">Stock Inventory</h2>
            <p className="text-[12.5px] text-slate-400 mt-1">Manage and track your premium diamond collection.</p>
          </div>
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition-colors cursor-pointer mt-0.5">
            <CloseIcon />
          </button>
        </div>

        {/* ── Scrollable Body ── */}
        <div className="flex-1 overflow-y-auto px-8 pb-6 flex flex-col min-h-0">

          {/* ── Growth Type Dropdown ── */}
          <div className={`mb-5 w-[50%] ${!hasPreview && "mx-auto"} `}>
            <label className="block text-[12.5px] font-semibold text-slate-700 mb-2">
              Growth Type <span className="text-red-500">*</span>
            </label>
            <select
              value={growthType}
              onChange={(e) => setGrowthType(e.target.value)}
              disabled={hasPreview || isConfirming || uploadState === "parsing"}
              className={`w-full px-4 py-2.5 text-[13px] border border-slate-200 rounded-lg bg-white text-slate-800 transition-colors appearance-none ${hasPreview || isConfirming || uploadState === "parsing" ? "cursor-not-allowed opacity-60" : "cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#b8924a]/30 focus:border-[#b8924a]"
                }`}

            >
              <option value="">Select growth type</option>
              {DIAMOND_TYPES.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          {/* ── Upload Zone ── */}
          {!hasPreview && growthType && (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => uploadState !== "parsing" && fileInputRef.current?.click()}
              className={[
                "rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-3 transition-all mb-6 w-[50%] mx-auto",
                uploadState === "parsing" ? "py-8 cursor-default" : "py-8 cursor-pointer",
                uploadState === "dragging" ? "border-[#b8924a] bg-[#b8924a]/5"
                  : uploadState === "error" ? "border-red-300 bg-red-50"
                    : "border-[#d4a96a]/60 bg-[#f8f9fb]",
              ].join(" ")}
            >
              <input ref={fileInputRef} type="file" accept=".csv,.xls,.xlsx" className="hidden" onChange={handleFileInput} />

              {isUploading || uploadState === "parsing" ? (
                <>
                  <ExcelIllustration />
                  <p className="text-[13px] font-medium text-slate-500 max-w-[200px] truncate text-center">{fileName}</p>
                  <div className="flex items-center gap-2 text-[12.5px] text-[#b8924a] font-medium"><SpinnerIcon /> Parsing file…</div>
                </>
              ) : uploadState === "error" ? (
                <>
                  <ExcelIllustration />
                  <p className="text-[13.5px] font-semibold text-red-500">Upload Failed</p>
                  <p className="text-[12px] text-red-400 text-center px-6">{errorMsg}</p>

                  {/* Detailed Errors */}
                  {reduxErrorDetails && reduxErrorDetails.length > 0 && (
                    <div className="mt-3 w-full px-8 max-h-[120px] overflow-y-auto custom-scrollbar">
                      <ul className="space-y-1.5 text-left border-t border-red-100 pt-3">
                        {reduxErrorDetails.map((detail, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-[11px] text-red-500 bg-red-50/50 p-2 rounded-md border border-red-100/50">
                            <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1 shrink-0" />
                            <p>
                              <span className="font-bold capitalize">{detail.path.replace(/([A-Z])/g, ' $1')}:</span> {detail.message}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <p className="text-[11.5px] text-slate-400 mt-2">Click to try again</p>
                </>
              ) : (
                <>
                  <ExcelIllustration />
                  <div className="text-center">
                    <p className="text-[14.5px] font-semibold text-slate-700">Upload Files</p>
                    <p className="text-[12.5px] text-slate-400 mt-1 leading-relaxed">
                      Drag and drop your files here, or{" "}
                      <span className="text-[#b8924a] font-medium">click to select.</span>
                      <br />Supported formats: xls, xlsx, csv
                    </p>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ── Preview Section ── */}
          {hasPreview && (
            <>
              {/* ── Statistics Summary ── */}
              <div className="grid grid-cols-3 gap-4 mb-5">
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex flex-col items-center justify-center shadow-sm">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">Total Records</span>
                  <span className="text-xl font-bold text-slate-700">{previewTotalRecords}</span>
                </div>
                <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex flex-col items-center justify-center shadow-sm">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-600/70 mb-1">Processed</span>
                  <span className="text-xl font-bold text-emerald-600">{processedRecords}</span>
                </div>
                <div className="bg-rose-50 border border-rose-100 rounded-xl p-3 flex flex-col items-center justify-center shadow-sm">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-rose-500/70 mb-1">Failed</span>
                  <span className="text-xl font-bold text-rose-500">{failedRecords}</span>
                </div>
              </div>

              <div className="flex items-center justify-between mb-3 px-1">
                <p className="text-[12px] text-slate-400">
                  Showing <span className="font-semibold text-slate-600">{allRows.length}</span> of <span className="font-semibold text-slate-600">{previewTotalRecords}</span> rows found in{" "}
                  <span className="text-[#b8924a] font-medium">{fileName}</span>
                </p>
              </div>

              {/* ── Preview Table ── */}
              <div className="border border-slate-200 mt-2 rounded-lg bg-white shadow-sm flex-1 min-h-0 flex flex-col">
                <div className="overflow-auto flex-1 scroll" style={{ maxHeight: '400px' }}>
                  <StockTable
                    data={allRows}
                    onAction={(id) => console.log("Preview action:", id)}
                    bare
                  />

                  {/* ── Sentinel ── */}
                  <div ref={sentinelRef} className="h-2 w-full" />

                  {loadingMore && (
                    <div className="flex items-center justify-center gap-2 text-[12px] text-[#b8924a] py-4">
                      <SpinnerIcon /> Loading more rows…
                    </div>
                  )}

                  {!loadingMore && allLoaded && allRows.length > 0 && (
                    <p className="text-center text-[11.5px] text-slate-300 py-3">
                      All {allRows.length} rows loaded
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* ── Footer ── */}
        <div className="px-8 py-4 flex justify-end items-center gap-3 shrink-0 bg-[#F8F9FC]">
          {(hasPreview || uploadState === "error") && (
            <button
              onClick={handleCancel}
              disabled={isCanceling || isConfirming}
              className={`px-6 py-2.5 text-[13px] font-medium bg-transparent border-none transition-all flex justify-center items-center gap-2 ${isCanceling || isConfirming ? "text-slate-400 cursor-not-allowed" : "text-[#b8924a] cursor-pointer hover:underline"
                }`}
            >
              {isCanceling ? <><SpinnerIcon /> Canceling...</> : "Cancel"}
            </button>
          )}
          {hasPreview && (
            <button
              onClick={handleImport}
              disabled={isConfirming}
              className={`px-6 py-2.5 rounded-xl text-white text-[13px] font-semibold border-none transition-all flex justify-center items-center gap-2 ${isConfirming ? "bg-[#b8924a]/60 cursor-not-allowed" : "bg-[#b8924a] hover:bg-[#a07840] cursor-pointer shadow-sm"
                }`}
            >
              {isConfirming ? (
                <><SpinnerIcon /> Confirming...</>
              ) : "Import Now"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}