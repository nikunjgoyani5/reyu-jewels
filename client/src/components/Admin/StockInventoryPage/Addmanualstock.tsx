import { useState, useEffect, useRef, useMemo } from "react";
import { useForm } from "react-hook-form";
import {
  SHAPES, WHITE_COLORS, FANCY_PRIMARY_COLORS, FANCY_SECONDARY_COLORS,
  OVERTONES, INTENSITIES, CLARITIES, GRADE_OPTIONS,
  FLUOR_INTENSITY, FLUOR_COLOR, LAB_OPTIONS, STATUS_OPTIONS, GROWTH_TYPES,
  COUNTRIES, GIRDLE_OPTIONS, GIRDLE_COND, CULET_OPTIONS,
  BGM_OPTIONS, YES_NO, SHADE_OPTIONS, BLACK_INC, KEY_TO_SYMBOL_OPTIONS,
  MAX_DIAMOND_IMAGES, MIN_DIAMOND_IMAGES,
} from "../../../utils/constants/Stockformoptions";

// ─── Types ────────────────────────────────────────────────────────────────────

type DiamondImage =
  | { type: "file"; file: File; preview: string }
  | { type: "url"; url: string };

export interface StockFormValues {
  certificateNo: string; growthType: string; lab: string; status: string;
  stoneId: string; inscription: string;
  shape: string; carat: string; colorType: "White" | "Fancy";
  whiteColor: string; fancyPrimaryColor: string; fancySecondaryColor: string;
  overtone: string; intensity: string;
  clarity: string; cut: string; polish: string; symmetry: string;
  fluorIntensity: string; fluorColor: string;
  keyToSymbol: string[];
  heartAndArrow: boolean;
  measLength: string; measWidth: string; measHeight: string;
  ratio: string; depth: string; table: string;
  starLength: string; lowerHalfLength: string;
  rapPrice: string; pricePerCt: string; discount: string; totalPrice: string; location: string;
  crownAngle: string; crownHeight: string; pavilionAngle: string; pavilionHeight: string;
  girdleMin: string; girdleMax: string;
  girdleCondition: string; girdlePercentage: string; culet: string;
  bgm: string; milky: string; eyeClean: string; shade: string; blackInclusion: string;
  description: string;
  nonCertified?: boolean;
}

// ─── Utility: block leading spaces in real-time ───────────────────────────────

/** Strips ALL spaces from numeric fields; strips leading spaces from text fields */
const noLeadingSpace = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
  const el = e.target;
  el.value = el.value.replace(/^\s+/, "");
};

/** On blur, fully trim the value */
const trimOnBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
  const el = e.target;
  el.value = el.value.trim();
  // Dispatch a native input event so React Hook Form picks up the trimmed value
  el.dispatchEvent(new Event("input", { bubbles: true }));
};

/** Validation rule: rejects blank/whitespace-only strings */
const noWhitespaceOnly = (value: string | any) =>
  !value || (typeof value === "string" ? value.trim().length > 0 : true) || "This field cannot be empty or contain only spaces";

// ─── Shared UI ────────────────────────────────────────────────────────────────

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-[12px] font-semibold text-black uppercase tracking-wide mb-1.5">
      {children}{required && <span className="text-red-400 ml-0.5">*</span>}
    </label>
  );
}

function ErrorMsg({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="text-[11.5px] text-red-400 mt-1.5 flex items-center gap-1">
      <svg className="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
      </svg>
      {message}
    </p>
  );
}

const inputCls = (err?: boolean) =>
  `w-full px-3.5 py-2.5 text-[13px] text-slate-700 border rounded-lg outline-none transition-all placeholder:text-slate-300 bg-white ${err ? "border-red-300 focus:border-red-400 focus:ring-2 focus:ring-red-100"
    : "border-slate-200 focus:border-[#b8924a] focus:ring-2 focus:ring-[#b8924a]/10"
  }`;

const selectCls = (err?: boolean) =>
  `w-full appearance-none px-3.5 py-2.5 pr-9 text-[13px] border rounded-lg outline-none cursor-pointer bg-white transition-all ${err ? "border-red-300 text-slate-700"
    : "border-slate-200 focus:border-[#b8924a] focus:ring-2 focus:ring-[#b8924a]/10 text-slate-700"
  }`;

const autoCls = "w-full px-3.5 py-2.5 text-[13px] text-slate-400 border border-slate-100 rounded-lg outline-none bg-slate-50 cursor-default";

function SelectField({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      {children}
      <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none"
        fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
      </svg>
    </div>
  );
}

function Section({ title, optional, children }: { title: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm">
      <div className="px-6 py-3.5 bg-[#F8F9FC] border-b border-slate-100 flex items-center gap-2">
        <span className="w-1 h-4 rounded-full bg-[#b8924a] inline-block shrink-0" />
        <h3 className="text-md font-bold text-slate-800 uppercase tracking-wider">{title}</h3>
        {optional && <span className="ml-1 text-[11px] font-medium text-slate-400 normal-case tracking-normal">(Optional)</span>}
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

// ─── Key to Symbol Multi-select ───────────────────────────────────────────────

function KeyToSymbolSelect({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const toggle = (item: string) =>
    onChange(value.includes(item) ? value.filter((v) => v !== item) : [...value, item]);

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)}
        className={["w-full min-h-[42px] px-3.5 py-2 text-[13px] border rounded-lg outline-none transition-all cursor-pointer bg-white text-left flex items-center justify-between gap-2",
          open ? "border-[#b8924a] ring-2 ring-[#b8924a]/10" : "border-slate-200"].join(" ")}>
        <span className="flex flex-wrap gap-1 flex-1 min-w-0">
          {value.length === 0 ? (
            <span className="text-slate-300">Select key to symbol</span>
          ) : (
            value.map((v) => (
              <span key={v} className="inline-flex items-center gap-1 bg-[#b8924a]/10 text-[#b8924a] text-[11px] font-semibold px-2 py-0.5 rounded-full">
                {v}
                <span role="button" onClick={(e) => { e.stopPropagation(); toggle(v); }}
                  className="cursor-pointer hover:text-red-500 leading-none">✕</span>
              </span>
            ))
          )}
        </span>
        <svg className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-56 overflow-y-auto">
          {KEY_TO_SYMBOL_OPTIONS.map((item) => (
            <label key={item} className="flex items-center gap-2.5 px-3.5 py-2 cursor-pointer hover:bg-slate-50 transition-colors">
              <input type="checkbox" checked={value.includes(item)} onChange={() => toggle(item)}
                className="w-3.5 h-3.5 rounded border-slate-300 accent-[#b8924a] cursor-pointer" />
              <span className="text-[13px] text-slate-700">{item}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Diamond Image Upload ─────────────────────────────────────────────────────

function DiamondImageUpload({ images, onChange, error }: {
  images: DiamondImage[];
  onChange: (imgs: DiamondImage[]) => void;
  error?: string;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [urlInput, setUrlInput] = useState("");
  const [urlError, setUrlError] = useState("");
  const [addMode, setAddMode] = useState<"file" | "url">("file");
  const canAdd = images.length < MAX_DIAMOND_IMAGES;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    const slots = MAX_DIAMOND_IMAGES - images.length;
    const newImgs: DiamondImage[] = files.slice(0, slots).map((f) => ({
      type: "file", file: f, preview: URL.createObjectURL(f),
    }));
    onChange([...images, ...newImgs]);
  };

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) { setUrlError("Please enter a URL"); return; }
    if (!/^https?:\/\/.+/.test(trimmed)) { setUrlError("Must start with http:// or https://"); return; }
    if (images.find((img) => img.type === "url" && img.url === trimmed)) { setUrlError("Already added"); return; }
    setUrlError(""); setUrlInput("");
    onChange([...images, { type: "url", url: trimmed }]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (!canAdd) return;
    const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/"));
    const slots = MAX_DIAMOND_IMAGES - images.length;
    const newImgs: DiamondImage[] = files.slice(0, slots).map((f) => ({
      type: "file", file: f, preview: URL.createObjectURL(f),
    }));
    if (newImgs.length) onChange([...images, ...newImgs]);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-[12px] text-slate-400">
          <span className={`font-semibold ${images.length >= MAX_DIAMOND_IMAGES ? "text-amber-500" : images.length > 0 ? "text-slate-600" : "text-slate-400"}`}>
            {images.length}
          </span>
          <span> / {MAX_DIAMOND_IMAGES} images</span>
          {images.length < MIN_DIAMOND_IMAGES && (
            <span className="ml-1.5 text-[11px] text-red-400 font-medium">(min {MIN_DIAMOND_IMAGES} required)</span>
          )}
        </p>
        {images.length >= MAX_DIAMOND_IMAGES && (
          <span className="text-[11.5px] text-amber-500 font-medium">Maximum reached</span>
        )}
      </div>

      {error && <ErrorMsg message={error} />}

      {images.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {images.map((img, i) => {
            const src = img.type === "file" ? img.preview : img.url;
            return (
              <div key={i} className="relative w-24 h-24 rounded-xl overflow-hidden border border-slate-200 group shrink-0">
                <img src={src} alt="" className="w-full h-full object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 24 24' fill='none' stroke='%23cbd5e1' stroke-width='1.5'%3E%3Crect x='3' y='3' width='18' height='18' rx='2'/%3E%3Ccircle cx='8.5' cy='8.5' r='1.5'/%3E%3Cpath d='m21 15-5-5L5 21'/%3E%3C/svg%3E"; }} />
                <button type="button" onClick={() => onChange(images.filter((_, j) => j !== i))}
                  className="absolute top-1.5 right-1.5 w-5 h-5 bg-red-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer leading-none z-10">✕</button>
                <div className={`absolute bottom-0 left-0 right-0 text-white text-[9px] px-1.5 py-0.5 font-medium truncate ${img.type === "url" ? "bg-blue-500/80" : "bg-black/50"}`}>
                  {img.type === "url" ? "🔗 URL" : `📁 ${img.file.name}`}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {canAdd && (
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="flex border-b border-slate-100 bg-slate-50">
            {(["file", "url"] as const).map((m) => (
              <button key={m} type="button" onClick={() => { setAddMode(m); setUrlError(""); }}
                className={["px-4 py-2 text-[12px] font-semibold transition-all cursor-pointer flex items-center gap-1.5",
                  addMode === m ? "bg-white text-[#b8924a] border-b-2 border-[#b8924a]" : "text-slate-400 hover:text-slate-600"].join(" ")}>
                {m === "file"
                  ? <><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" /></svg> Upload File</>
                  : <><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" /></svg> Paste URL</>}
              </button>
            ))}
            <div className="ml-auto flex items-center pr-3">
              <span className="text-[11px] text-slate-400">{MAX_DIAMOND_IMAGES - images.length} slot{MAX_DIAMOND_IMAGES - images.length !== 1 ? "s" : ""} left</span>
            </div>
          </div>
          <div className="p-4">
            {addMode === "file" ? (
              <div onDragOver={(e) => e.preventDefault()} onDrop={handleDrop} onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 py-6 cursor-pointer transition-all hover:border-[#b8924a] hover:bg-[#fdf8f2] bg-slate-50">
                <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileChange} />
                <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 18h16.5M3.75 6h.008v.008H3.75V6zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                </svg>
                <p className="text-[13px] font-medium text-slate-500">Click or drag images here</p>
                <p className="text-[11.5px] text-slate-400">PNG, JPG, WEBP — up to {MAX_DIAMOND_IMAGES} images</p>
              </div>
            ) : (
              <div className="flex gap-2">
                <div className="flex-1">
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => {
                      // Prevent leading spaces in URL input
                      const val = e.target.value.replace(/^\s+/, "");
                      setUrlInput(val);
                      setUrlError("");
                    }}
                    onBlur={(e) => setUrlInput(e.target.value.trim())}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddUrl())}
                    placeholder="https://cdn.example.com/diamond-image.jpg"
                    className={inputCls(!!urlError)}
                  />
                  <ErrorMsg message={urlError} />
                </div>
                <button type="button" onClick={handleAddUrl}
                  className="px-4 py-2.5 rounded-lg bg-[#b8924a] text-white text-[12.5px] font-semibold hover:bg-[#a07840] transition-colors cursor-pointer shrink-0 self-start">Add</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── File or URL Field ────────────────────────────────────────────────────────

type MediaFieldType = "certificate" | "video";

interface FileOrUrlFieldProps {
  label: string; fieldType: MediaFieldType; accept: string; acceptLabel: string; urlPlaceholder: string;
  onFileChange: (file: File | null) => void; onUrlChange: (url: string) => void;
  fileValue: File | null; urlValue: string; urlError?: string;
  required?: boolean;
  disabled?: boolean;
}

function FileOrUrlField({
  label, fieldType, accept, acceptLabel, urlPlaceholder,
  onFileChange, onUrlChange, fileValue, urlValue, urlError, required, disabled
}: FileOrUrlFieldProps) {
  const [mode, setMode] = useState<"file" | "url">("file");
  const inputRef = useRef<HTMLInputElement>(null);

  const hasFile = !!fileValue;
  const hasUrl = !!urlValue;
  const hasValue = hasFile || hasUrl;

  const previewSrc = fileValue ? URL.createObjectURL(fileValue) : urlValue || null;
  const isPdf = fileValue?.type === "application/pdf" || fileValue?.name?.endsWith(".pdf");

  const handleClear = () => { onFileChange(null); onUrlChange(""); };

  useEffect(() => {
    if (urlValue && !fileValue) {
      setMode("url");
    }
  }, [urlValue, fileValue]);

  return (
    <div className={disabled ? "opacity-60 pointer-events-none grayscale-[50%]" : ""}>
      <FieldLabel required={!disabled && required}>{label}</FieldLabel>

      <div className="flex items-center justify-between mb-3">
        <p className="text-[12px] text-slate-400">
          <span className={`font-semibold ${hasValue ? "text-amber-500" : "text-slate-400"}`}>{hasValue ? 1 : 0}</span>
          <span> / 1 added</span>
        </p>
        {hasValue && <span className="text-[11.5px] text-amber-500 font-medium">Maximum reached</span>}
      </div>

      {!hasValue && (
        <div className="flex rounded-lg border border-slate-200 overflow-hidden mb-3 w-fit">
          {(["file", "url"] as const).map((m) => (
            <button key={m} type="button" onClick={() => setMode(m)}
              className={["px-4 py-1.5 text-[12px] font-semibold transition-all cursor-pointer",
                mode === m ? "bg-[#b8924a] text-white" : "bg-white text-slate-500 hover:bg-slate-50"].join(" ")}>
              {m === "file" ? "Upload File" : "Paste URL"}
            </button>
          ))}
        </div>
      )}

      {hasValue && previewSrc && (
        <div className="mb-2 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 relative group">
          {fieldType === "video" ? (
            <video src={previewSrc} controls className="w-full max-h-48 object-contain bg-black" />
          ) : isPdf ? (
            <div className="flex items-center gap-3 px-4 py-4">
              <div className="w-10 h-10 bg-red-50 border border-red-200 rounded-lg flex items-center justify-center shrink-0">
                <svg className="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M14.25 2.25H5.25A2.25 2.25 0 003 4.5v15A2.25 2.25 0 005.25 21.75h13.5A2.25 2.25 0 0021 19.5V8.25L14.25 2.25z" />
                  <path fill="white" d="M14.25 2.25V8.25H21" />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold text-slate-700 truncate">{fileValue?.name || "Certificate PDF"}</p>
                <p className="text-[11px] text-slate-400">PDF Document</p>
              </div>
            </div>
          ) : (
            <img src={previewSrc} alt="Preview" className="w-full max-h-48 object-contain"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
          )}
          <button type="button" onClick={handleClear}
            className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-10">✕</button>
        </div>
      )}

      {hasValue && (
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => { handleClear(); }}
            className="text-[11.5px] text-[#b8924a] underline cursor-pointer hover:text-[#a07840]">
            {hasFile ? <>Replace file<input ref={inputRef} type="file" accept={accept} className="hidden"
              onChange={(e) => { onFileChange(e.target.files?.[0] || null); e.target.value = ""; }} /></> : "Change URL"}
          </button>
          <span className="text-slate-200 text-xs">|</span>
          <button type="button" onClick={handleClear}
            className="text-[11.5px] text-red-400 underline cursor-pointer hover:text-red-600">Remove</button>
        </div>
      )}

      {!hasValue && (
        mode === "file" ? (
          <div onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 py-5 cursor-pointer transition-all hover:border-[#b8924a] hover:bg-[#fdf8f2] bg-slate-50">
            <input ref={inputRef} type="file" accept={accept} className="hidden"
              onChange={(e) => { onFileChange(e.target.files?.[0] || null); e.target.value = ""; }} />
            {fieldType === "video"
              ? <svg className="w-7 h-7 text-slate-300" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" /></svg>
              : <svg className="w-7 h-7 text-slate-300" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" /></svg>}
            <p className="text-[12.5px] font-medium text-slate-500">Click to upload</p>
            <p className="text-[11px] text-slate-400">{acceptLabel}</p>
          </div>
        ) : (
          <div>
            <div className="flex gap-2">
              <input
                type="url"
                value={urlValue}
                onChange={(e) => onUrlChange(e.target.value.replace(/^\s+/, ""))}
                onBlur={(e) => onUrlChange(e.target.value.trim())}
                placeholder={urlPlaceholder}
                className={`flex-1 ${inputCls(!!urlError)}`}
              />
              {urlValue && (
                <button type="button" onClick={() => onUrlChange("")}
                  className="px-3 py-2.5 rounded-lg border border-slate-200 text-[12px] text-slate-500 hover:bg-slate-50 cursor-pointer shrink-0">Clear</button>
              )}
            </div>
            <ErrorMsg message={urlError} />
          </div>
        )
      )}
    </div>
  );
}

// ─── Main Form ────────────────────────────────────────────────────────────────

export interface AddManualStockFormProps {
  onSubmit: (data: StockFormValues & {
    diamondImages: DiamondImage[];
    certFile: File | null; certUrl: string;
    videoFile: File | null; videoUrl: string;
    nonCertified?: boolean;
  }) => void;
  onCancel?: () => void;
  initialData?: any;
  isEditMode?: boolean;
}

export default function AddManualStock({ onSubmit, onCancel, initialData, isEditMode }: AddManualStockFormProps) {
  const [colorTab, setColorTab] = useState<"White" | "Fancy">("White");
  const [diamondImages, setDiamondImages] = useState<DiamondImage[]>([]);
  const [imagesError, setImagesError] = useState("");
  const [keyToSymbol, setKeyToSymbol] = useState<string[]>([]);
  const [certFile, setCertFile] = useState<File | null>(null);
  const [certUrl, setCertUrl] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [certUrlError, setCertUrlError] = useState("");
  const [videoUrlError, setVideoUrlError] = useState("");
  const [certMediaError, setCertMediaError] = useState("");

  const [inscriptionEdited, setInscriptionEdited] = useState(false);
  const mediaSectionRef = useRef<HTMLDivElement>(null);

  // ── Map initialData → form values ──────────────────────────────────────────
  const mappedValues = useMemo(() => {
    if (!initialData || !isEditMode) return undefined;

    const dbData = initialData.data || initialData;
    if (!dbData || typeof dbData !== "object" || Array.isArray(dbData)) return undefined;

    const info = dbData.diamondInformation || {};
    const pricing = dbData.pricing || {};
    const measurements = info.measurements || {};
    const proportions = info.proportions || {};
    const girdle = info.girdle || {};

    return {
      certificateNo: info.certificateNumber || info.certificateNo || "",
      growthType: info.growthType || "",
      lab: info.lab || "None",
      status: dbData.availabilityStatus || info.status || "Available",
      stoneId: info.stoneId || "",
      inscription: info.inscription || "",
      nonCertified: info.nonCertified || false,

      shape: info.shape || "",
      carat: info.carat != null ? String(info.carat) : "",
      colorType: (info.colorType === "Fancy" ? "Fancy" : "White") as "White" | "Fancy",
      whiteColor: info.whiteColor || info.color || "",
      fancyPrimaryColor: info.fancyPrimaryColor || "",
      fancySecondaryColor: info.fancySecondaryColor || "",
      overtone: info.overtone || "None",
      intensity: info.intensity || info.fancyIntensity || "",

      clarity: info.clarity || "",
      cut: info.cut || "",
      polish: info.polish || "",
      symmetry: info.symmetry || "",

      fluorIntensity: info.fluorIntensity || "None",
      fluorColor: info.fluorColor || "None",
      keyToSymbol: Array.isArray(info.keyToSymbol) ? info.keyToSymbol : [],
      heartAndArrow: info.heartAndArrow === "true" || info.heartAndArrow === true,

      measLength: measurements.length != null ? String(measurements.length) : "",
      measWidth: measurements.width != null ? String(measurements.width) : "",
      measHeight: measurements.height != null ? String(measurements.height) : "",
      ratio: measurements.ratio != null ? String(measurements.ratio) : "",

      depth: proportions.depth != null ? String(proportions.depth) : "",
      table: proportions.table != null ? String(proportions.table) : "",
      starLength: proportions.starLength != null ? String(proportions.starLength) : "",
      lowerHalfLength: proportions.lowerHalfLength != null ? String(proportions.lowerHalfLength) : "",

      rapPrice: pricing.rapPrice != null ? String(pricing.rapPrice) : "",
      pricePerCt: pricing.pricePerCarat != null ? String(pricing.pricePerCarat) : "",
      discount: pricing.discount != null ? String(pricing.discount) : "",
      totalPrice: pricing.totalPrice != null ? String(pricing.totalPrice) : "",
      location: info.location || "",

      crownAngle: proportions.crownAngle != null ? String(proportions.crownAngle) : "",
      crownHeight: proportions.crownHeight != null ? String(proportions.crownHeight) : "",
      pavilionAngle: proportions.pavilionAngle != null ? String(proportions.pavilionAngle) : "",
      pavilionHeight: proportions.pavilionHeight != null ? String(proportions.pavilionHeight) : "",

      girdleMin: girdle.min || "",
      girdleMax: girdle.max || "",
      girdleCondition: girdle.condition || "",
      girdlePercentage: girdle.percentage != null ? String(girdle.percentage) : "",
      culet: info.culet || "None",

      bgm: info.bgm || "No",
      milky: info.milky || "No",
      eyeClean: info.eyeClean || "No",
      shade: info.shade || "None",
      blackInclusion: info.blackInclusion || "None",
      description: info.description || "",
    };
  }, [initialData, isEditMode]);

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<StockFormValues>({
    defaultValues: {
      certificateNo: "", growthType: "", lab: "None", status: "Available",
      stoneId: "", inscription: "",
      shape: "", carat: "", colorType: "White",
      whiteColor: "", fancyPrimaryColor: "", fancySecondaryColor: "",
      overtone: "None", intensity: "",
      clarity: "", cut: "", polish: "", symmetry: "",
      fluorIntensity: "None", fluorColor: "None", keyToSymbol: [],
      heartAndArrow: false,
      measLength: "", measWidth: "", measHeight: "", ratio: "",
      depth: "", table: "", starLength: "", lowerHalfLength: "",
      rapPrice: "", pricePerCt: "", discount: "", totalPrice: "", location: "",
      crownAngle: "", crownHeight: "", pavilionAngle: "", pavilionHeight: "",
      girdleMin: "", girdleMax: "", girdleCondition: "", girdlePercentage: "", culet: "None",
      bgm: "No", milky: "No", eyeClean: "No", shade: "None", blackInclusion: "None", description: "",
      nonCertified: false,
    },
    values: mappedValues,
  });

  // ── Sync non-RHF state ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!initialData || !isEditMode) return;

    const dbData = initialData.data || initialData;
    const info = dbData.diamondInformation || {};
    const media = dbData.media || {};

    setColorTab(info.colorType === "Fancy" ? "Fancy" : "White");
    setKeyToSymbol(Array.isArray(info.keyToSymbol) ? info.keyToSymbol : []);

    const imagesList = Array.isArray(media.images) ? media.images : [];
    setDiamondImages(imagesList.map((url: string) => ({ type: "url", url })));

    if (media.certificateUrl) setCertUrl(media.certificateUrl);
    if (media.video) setVideoUrl(media.video);

    setInscriptionEdited(!!info.inscription);
  }, [initialData, isEditMode, reset, mappedValues]);

  // ── Watch values ──────────────────────────────────────────────────────────
  const caratVal = watch("carat");
  const priceVal = watch("pricePerCt");
  const discVal = watch("discount");
  const lenVal = watch("measLength");
  const widVal = watch("measWidth");
  const milkyVal = watch("milky");
  const shadeVal = watch("shade");
  const labVal = watch("lab");
  const certNoVal = watch("certificateNo");
  const nonCertified = watch("nonCertified");

  // ── Auto total price ──────────────────────────────────────────────────────
  useEffect(() => {
    const c = parseFloat(caratVal), p = parseFloat(priceVal);
    if (!isNaN(c) && !isNaN(p) && c > 0 && p > 0) {
      const disc = parseFloat(discVal) || 0;
      setValue("totalPrice", (c * p * (1 - disc / 100)).toFixed(2));
    } else setValue("totalPrice", "");
  }, [caratVal, priceVal, discVal, setValue]);

  // ── Auto ratio ────────────────────────────────────────────────────────────
  useEffect(() => {
    const l = parseFloat(lenVal), w = parseFloat(widVal);
    setValue("ratio", (!isNaN(l) && !isNaN(w) && w > 0) ? (l / w).toFixed(2) : "");
  }, [lenVal, widVal, setValue]);

  // ── Auto BGM ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const shadeActive = !!shadeVal && shadeVal !== "" && shadeVal !== "None";
    if (milkyVal === "Yes" || shadeActive) {
      setValue("bgm", "Yes");
    } else if (milkyVal === "No" && !shadeActive) {
      setValue("bgm", "No");
    }
  }, [milkyVal, shadeVal, setValue]);

  // ── Auto Inscription ─────────────────────────────────────────────────────
  useEffect(() => {
    if (isEditMode) return;
    if (nonCertified) return;
    if (inscriptionEdited) return;

    if (labVal && certNoVal && labVal !== "None") {
      setValue("inscription", `${labVal}-${certNoVal}`);
    } else {
      setValue("inscription", "");
    }
  }, [labVal, certNoVal, inscriptionEdited, setValue, isEditMode, nonCertified]);

  const validateUrl = (v: string) => !v || /^https?:\/\/.+/.test(v);

  const validateMedia = () => {
    let hasErr = false;

    if (diamondImages.length < MIN_DIAMOND_IMAGES) {
      setImagesError(`At least ${MIN_DIAMOND_IMAGES} diamond image is required`);
      hasErr = true;
    } else {
      setImagesError("");
    }

    if (nonCertified) {
      setCertMediaError("");
    } else {
      if (!certFile && !certUrl) {
        setCertMediaError("Certificate file or URL is required");
        hasErr = true;
      } else {
        setCertMediaError("");
      }
    }

    if (!nonCertified && certUrl && !validateUrl(certUrl)) { setCertUrlError("Must start with http:// or https://"); hasErr = true; }
    if (videoUrl && !validateUrl(videoUrl)) { setVideoUrlError("Must start with http:// or https://"); hasErr = true; }

    if (hasErr && mediaSectionRef.current) {
      mediaSectionRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    return hasErr;
  };

  const handleFormSubmit = (data: StockFormValues) => {
    const hasMediaErr = validateMedia();
    if (hasMediaErr) return;

    const submissionData = {
      ...data,
      colorType: colorTab,
      keyToSymbol,
      diamondImages,
      certFile, certUrl,
      videoFile, videoUrl,
    };

    if (data.nonCertified) {
      onSubmit({
        ...submissionData,
        lab: "None",
        certificateNo: "None",
        inscription: "None",
        certFile: null,
        certUrl: "",
      });
    } else {
      onSubmit(submissionData);
    }
  };

  const handleFormInvalid = () => {
    validateMedia();
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit, handleFormInvalid)} className="flex flex-col gap-5 p-4" style={{ fontFamily: "'Poppins', sans-serif" }}>

      {/* Dynamic Heading */}
      <div className="flex items-center justify-between mb-2 px-2">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
            {isEditMode ? "Update Diamond Details" : "Add New Diamond to Inventory"}
          </h2>
          <p className="text-[13px] text-slate-400 mt-1 font-medium">
            {isEditMode
              ? "Modify the existing stone information and save changes"
              : "Fill out the fields below to list a new stone in your inventory"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              style={{ cursor: "pointer" }}
              className="cursor-pointer flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-all text-[13px] font-semibold shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
              </svg>
              Back
            </button>
          )}
        </div>
      </div>

      {/* ── 1. Identification ── */}
      <Section title="Identification">
        {/* Non-Certified Toggle */}
        <div className="mb-6 flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100 w-fit">
          <input
            {...register("nonCertified")}
            type="checkbox"
            id="nonCertified"
            className="w-4 h-4 rounded border-slate-300 accent-[#b8924a] cursor-pointer"
          />
          <label htmlFor="nonCertified" className="text-[13px] font-bold text-slate-700 cursor-pointer select-none uppercase tracking-wide">
            Non-Certified Diamond
          </label>
        </div>

        <div className="grid grid-cols-3 gap-5">

          <div className={nonCertified ? "opacity-50 cursor-not-allowed" : ""}>
            <FieldLabel required={!nonCertified}>Certificate Number</FieldLabel>
            <input
              {...(() => {
                const { onChange, onBlur, ...rest } = register("certificateNo", {
                  required: !nonCertified && "Certificate number is required",
                  validate: { noWhitespace: noWhitespaceOnly },
                });
                return {
                  ...rest,
                  onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                    e.target.value = e.target.value.replace(/^\s+/, "");
                    onChange(e); // Ensure RHF gets the cleaned value immediately
                  },
                  onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
                    trimOnBlur(e);
                    onBlur(e);
                  },
                };
              })()}
              placeholder={nonCertified ? "N/A" : "e.g. 2456781234"}
              className={`${inputCls(!!errors.certificateNo)} ${nonCertified ? "pointer-events-none" : ""}`}
              readOnly={nonCertified}
            />
            <ErrorMsg message={errors.certificateNo?.message} />
          </div>

          <div>
            <FieldLabel required>Growth Type</FieldLabel>
            <SelectField>
              <select {...register("growthType", { required: "Growth type is required" })} className={selectCls(!!errors.growthType)}>
                <option value="">Select growth type</option>
                {GROWTH_TYPES.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </SelectField>
            <ErrorMsg message={errors.growthType?.message} />
          </div>

          <div className={nonCertified ? "opacity-50 cursor-not-allowed" : ""}>
            <FieldLabel required={!nonCertified}>Lab</FieldLabel>
            <SelectField>
              <select {...register("lab", { required: !nonCertified && "Lab is required" })} className={`${selectCls(!!errors.lab)} ${nonCertified ? "pointer-events-none" : ""}`} disabled={nonCertified}>
                {LAB_OPTIONS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </SelectField>
            <ErrorMsg message={errors.lab?.message} />
          </div>

          <div>
            <FieldLabel required>Availability Status</FieldLabel>
            <SelectField>
              <select {...register("status", { required: "Status is required" })} className={selectCls(!!errors.status)}>
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </SelectField>
            <ErrorMsg message={errors.status?.message} />
          </div>

          <div>
            <FieldLabel required>Stone ID</FieldLabel>
            <input
              {...(() => {
                const { onChange, onBlur, ...rest } = register("stoneId", {
                  required: "Stone ID is required",
                  validate: { noWhitespace: noWhitespaceOnly },
                });
                return {
                  ...rest,
                  onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                    e.target.value = e.target.value.replace(/^\s+/, "");
                    onChange(e);
                  },
                  onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
                    trimOnBlur(e);
                    onBlur(e);
                  },
                };
              })()}
              placeholder="e.g. STK-00421"
              className={inputCls(!!errors.stoneId)}
            />
            <ErrorMsg message={errors.stoneId?.message} />
          </div>

          <div className={nonCertified ? "opacity-50 cursor-not-allowed" : ""}>
            <FieldLabel required={!nonCertified}>Inscription</FieldLabel>
            <div className="relative">
              <input
                {...(() => {
                  const { onChange, onBlur, ...rest } = register("inscription", {
                    required: !nonCertified && "Inscription is required",
                    validate: { noWhitespace: noWhitespaceOnly },
                  });
                  return {
                    ...rest,
                    onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
                      trimOnBlur(e);
                      onBlur(e);
                    },
                    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                      const newVal = e.target.value.replace(/^\s+/, "");
                      e.target.value = newVal;

                      // Auto-fill logic integration
                      const autoVal = labVal && certNoVal && labVal !== "None" ? `${labVal}-${certNoVal}` : "";
                      
                      if (newVal === "" || newVal === autoVal) {
                        // Reset to auto-mode if cleared or matches auto-value
                        setInscriptionEdited(false);
                      } else {
                        // Mark as manually edited
                        setInscriptionEdited(true);
                      }

                      onChange(e);
                    },
                  };
                })()}
                placeholder={nonCertified ? "N/A" : "e.g. GIA-2456781234"}
                className={`${inputCls(!!errors.inscription)} ${nonCertified ? "pointer-events-none" : ""}`}
                readOnly={nonCertified}
              />
              {!nonCertified && inscriptionEdited && (
                <button
                  type="button"
                  title="Reset to auto-generated"
                  onClick={() => {
                    setInscriptionEdited(false);
                    setValue("inscription", labVal && certNoVal ? `${labVal}-${certNoVal}` : "");
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-[#b8924a] font-semibold underline cursor-pointer hover:text-[#a07840] whitespace-nowrap"
                >
                  Auto
                </button>
              )}
            </div>
            {!nonCertified && (
              <p className="text-[11px] text-slate-400 mt-1.5">
                {inscriptionEdited
                  ? "Manually entered — click Auto to reset"
                  : "Auto-filled from Lab + Certificate No"}
              </p>
            )}
            <ErrorMsg message={errors.inscription?.message} />
          </div>

        </div>
      </Section>

      {/* ── 2. Diamond Specifications ── */}
      <Section title="Diamond Specifications">
        <div className="grid grid-cols-3 gap-5 mb-5">

          <div>
            <FieldLabel required>Shape</FieldLabel>
            <SelectField>
              <select {...register("shape", { required: "Shape is required" })} className={selectCls(!!errors.shape)}>
                <option value="">Select shape</option>
                {SHAPES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </SelectField>
            <ErrorMsg message={errors.shape?.message} />
          </div>

          <div>
            <FieldLabel required>Carat</FieldLabel>
            <input
              {...register("carat", {
                required: "Carat is required",
                min: { value: 0.01, message: "Must be > 0" },
                pattern: { value: /^\d+(\.\d+)?$/, message: "Enter a valid number" },
                onBlur: trimOnBlur,
              })}
              type="number" step="0.01" min={0} placeholder="e.g. 1.24"
              className={inputCls(!!errors.carat)}
            />
            <ErrorMsg message={errors.carat?.message} />
          </div>

          <div>
            <FieldLabel required>Clarity</FieldLabel>
            <SelectField>
              <select {...register("clarity", { required: "Clarity is required" })} className={selectCls(!!errors.clarity)}>
                <option value="">Select clarity</option>
                {CLARITIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </SelectField>
            <ErrorMsg message={errors.clarity?.message} />
          </div>

        </div>

        {/* Color tab */}
        <div className="border border-slate-100 rounded-xl overflow-hidden mb-5">
          <div className="flex border-b border-slate-100 bg-slate-50">
            {(["White", "Fancy"] as const).map((tab) => (
              <button key={tab} type="button" onClick={() => setColorTab(tab)}
                className={["px-5 py-2.5 text-[13px] font-semibold cursor-pointer border-b-2 transition-all",
                  colorTab === tab ? "text-[#b8924a] border-[#b8924a] bg-white" : "text-slate-400 border-transparent hover:text-slate-600"].join(" ")}>
                {tab}
              </button>
            ))}
          </div>
          <div className="p-4">
            {colorTab === "White" ? (
              <div className="max-w-xs">
                <FieldLabel required>Color Grade</FieldLabel>
                <SelectField>
                  <select
                    {...register("whiteColor", {
                      validate: (val) =>
                        colorTab !== "White" || !!val || "Color grade is required for white diamonds",
                    })}
                    className={selectCls(!!errors.whiteColor)}
                  >
                    <option value="">Select color grade</option>
                    {WHITE_COLORS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </SelectField>
                <ErrorMsg message={errors.whiteColor?.message} />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-5">
                {[
                  { label: "Primary Color", name: "fancyPrimaryColor", opts: FANCY_PRIMARY_COLORS, ph: "Select primary color", req: true },
                  { label: "Secondary Color", name: "fancySecondaryColor", opts: FANCY_SECONDARY_COLORS, ph: "Select secondary color", req: false },
                  { label: "Overtone", name: "overtone", opts: OVERTONES, ph: "Select overtone", req: false },
                  { label: "Intensity", name: "intensity", opts: INTENSITIES, ph: "Select intensity", req: true },
                ].map(({ label, name, opts, ph, req }) => (
                  <div key={name}>
                    <FieldLabel required={req}>{label}</FieldLabel>
                    <SelectField>
                      <select
                        {...register(name as keyof StockFormValues, req ? {
                          validate: (val) =>
                            colorTab !== "Fancy" || !!val || `${label} is required for fancy diamonds`,
                        } : {})}
                        className={selectCls(!!(errors as Record<string, unknown>)[name])}
                      >
                        {!opts.includes("None") && !opts.includes("No") && <option value="">{ph}</option>}
                        {opts.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </SelectField>
                    <ErrorMsg message={(errors as Record<string, { message?: string }>)[name]?.message} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Cut / Polish / Symmetry */}
        <div className="grid grid-cols-3 gap-5 mb-5">
          {[
            { label: "Cut", name: "cut", required: true },
            { label: "Polish", name: "polish", required: true },
            { label: "Symmetry", name: "symmetry", required: true },
          ].map(({ label, name, required }) => (
            <div key={name}>
              <FieldLabel required={required}>{label}</FieldLabel>
              <SelectField>
                <select
                  {...register(name as keyof StockFormValues, required ? { required: `${label} is required` } : {})}
                  className={selectCls(!!(errors as Record<string, unknown>)[name])}
                >
                  <option value="">Select {label.toLowerCase()}</option>
                  {GRADE_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </SelectField>
              <ErrorMsg message={(errors as Record<string, { message?: string }>)[name]?.message} />
            </div>
          ))}
        </div>

        {/* Fluorescence */}
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 mb-5">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3">Fluorescence</p>
          <div className="grid grid-cols-2 gap-5">
            {[
              { label: "Intensity", name: "fluorIntensity", opts: FLUOR_INTENSITY },
              { label: "Color", name: "fluorColor", opts: FLUOR_COLOR },
            ].map(({ label, name, opts }) => (
              <div key={name}>
                <FieldLabel>{label}</FieldLabel>
                <SelectField>
                  <select {...register(name as keyof StockFormValues)} className={selectCls()}>
                    {!opts.includes("None") && !opts.includes("No") && <option value="">Select {label.toLowerCase()}</option>}
                    {opts.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </SelectField>
              </div>
            ))}
          </div>
        </div>

        {/* Key to Symbol + Heart & Arrow */}
        <div className="flex flex-col gap-5">
          <div>
            <FieldLabel>Key to Symbol</FieldLabel>
            <KeyToSymbolSelect value={keyToSymbol} onChange={setKeyToSymbol} />
            <p className="text-[11px] text-slate-300 mt-1.5">Select all that apply — multiple values allowed</p>
          </div>

          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
            <label className="inline-flex items-center gap-3 cursor-pointer select-none">
              <div className="relative w-10 h-6 shrink-0">
                <input type="checkbox" {...register("heartAndArrow")} className="sr-only peer" />
                <div className="w-10 h-6 rounded-full border-2 border-slate-200 bg-white peer-checked:bg-[#b8924a] peer-checked:border-[#b8924a] transition-all" />
                <div className="absolute top-[3px] left-[3px] w-4 h-4 rounded-full bg-slate-300 peer-checked:translate-x-4 peer-checked:bg-white transition-all" />
              </div>
              <div>
                <span className="block text-[13px] font-semibold text-slate-700">Heart &amp; Arrow</span>
                <span className="block text-[11px] text-slate-400 mt-0.5">Enable if this diamond exhibits H&amp;A optical symmetry pattern</span>
              </div>
            </label>
          </div>
        </div>
      </Section>

      {/* ── 3. Measurements ── */}
      <Section title="Measurements">
        <div className="grid grid-cols-4 gap-5 mb-5">
          {[
            { label: "Length (mm)", name: "measLength", ph: "e.g. 6.40" },
            { label: "Width (mm)", name: "measWidth", ph: "e.g. 6.38" },
            { label: "Height (mm)", name: "measHeight", ph: "e.g. 3.95" },
          ].map(({ label, name, ph }) => (
            <div key={name}>
              <FieldLabel required>{label}</FieldLabel>
              <input
                {...register(name as keyof StockFormValues, {
                  required: `${label} is required`,
                  pattern: { value: /^\d+(\.\d+)?$/, message: "Valid number required" },
                  onBlur: trimOnBlur,
                })}
                type="number" step="0.01" min={0} placeholder={ph}
                className={inputCls(!!(errors as Record<string, unknown>)[name])}
              />
              <ErrorMsg message={(errors as Record<string, { message?: string }>)[name]?.message} />
            </div>
          ))}
          <div>
            <FieldLabel>Ratio</FieldLabel>
            <input {...register("ratio")} readOnly placeholder="Auto (L ÷ W)" className={autoCls} />
            <p className="text-[11px] text-slate-300 mt-1.5">Auto from Length ÷ Width</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-5">
          <div>
            <FieldLabel required>Depth (%)</FieldLabel>
            <input
              {...register("depth", { required: "Depth is required", onBlur: trimOnBlur })}
              type="number" step="0.01" min={0} placeholder="e.g. 61.8"
              className={inputCls(!!errors.depth)}
            />
            <ErrorMsg message={errors.depth?.message} />
          </div>
          <div>
            <FieldLabel required>Table (%)</FieldLabel>
            <input
              {...register("table", { required: "Table is required", onBlur: trimOnBlur })}
              type="number" step="0.01" min={0} placeholder="e.g. 57.0"
              className={inputCls(!!errors.table)}
            />
            <ErrorMsg message={errors.table?.message} />
          </div>
          <div>
            <FieldLabel>Star Length (%)</FieldLabel>
            <input {...register("starLength", { onBlur: trimOnBlur })} type="number" step="0.1" min="0" max="100" placeholder="e.g. 50.0" className={inputCls()} />
          </div>
          <div>
            <FieldLabel>Lower Half Length (%)</FieldLabel>
            <input {...register("lowerHalfLength", { onBlur: trimOnBlur })} type="number" step="0.1" min="0" max="100" placeholder="e.g. 75.0" className={inputCls()} />
          </div>
        </div>
      </Section>

      {/* ── 4. Pricing ── */}
      <Section title="Pricing">
        <div className="grid grid-cols-5 gap-5">
          <div>
            <FieldLabel required>Rap Price (₹)</FieldLabel>
            <input
              {...register("rapPrice", { required: "Rap price is required", min: { value: 0.01, message: "Must be > 0" }, onBlur: trimOnBlur })}
              type="number" step="0.01" min={0} placeholder="e.g. 14000"
              className={inputCls(!!errors.rapPrice)}
            />
            <ErrorMsg message={errors.rapPrice?.message} />
          </div>
          <div>
            <FieldLabel required>Price / Ct (₹)</FieldLabel>
            <input
              {...register("pricePerCt", { required: "Price per carat is required", min: { value: 0.01, message: "Must be > 0" }, onBlur: trimOnBlur })}
              type="number" step="0.01" min={0} placeholder="e.g. 12450"
              className={inputCls(!!errors.pricePerCt)}
            />
            <ErrorMsg message={errors.pricePerCt?.message} />
          </div>
          <div>
            <FieldLabel required>Discount (%)</FieldLabel>
            <input
              {...register("discount", {
                required: "Discount is required",
                min: { value: 0, message: "Cannot be negative" },
                max: { value: 100, message: "Cannot exceed 100" },
                onBlur: trimOnBlur,
              })}
              type="number" step="0.01" min={0} placeholder="e.g. 5.0"
              className={inputCls(!!errors.discount)}
            />
            <ErrorMsg message={errors.discount?.message} />
          </div>
          <div>
            <FieldLabel>Total Price (₹)</FieldLabel>
            <input {...register("totalPrice")} readOnly placeholder="Auto-calculated" className={autoCls} />
            <p className="text-[11px] text-slate-300 mt-1.5">Updates instantly</p>
          </div>
          <div>
            <FieldLabel required>Location</FieldLabel>
            <SelectField>
              <select {...register("location", { required: "Location is required" })} className={selectCls(!!errors.location)}>
                <option value="">Select location</option>
                {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </SelectField>
            <ErrorMsg message={errors.location?.message} />
          </div>
        </div>
      </Section>

      {/* ── 5. Media ── */}
      <div ref={mediaSectionRef}>
        <Section title="Media">
        <div className="flex flex-col gap-6">
          <div>
            <FieldLabel required>Diamond Image(s)</FieldLabel>
            <DiamondImageUpload
              images={diamondImages}
              onChange={(imgs) => { setDiamondImages(imgs); if (imgs.length >= MIN_DIAMOND_IMAGES) setImagesError(""); }}
              error={imagesError}
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <FileOrUrlField
                label="Certificate"
                fieldType="certificate"
                accept=".pdf,.jpg,.jpeg,.png"
                acceptLabel="PDF, JPG, PNG supported"
                urlPlaceholder="https://www.gia.edu/report-check/..."
                fileValue={certFile}
                urlValue={certUrl}
                urlError={certUrlError}
                required
                onFileChange={(f) => { setCertFile(f); if (f) setCertMediaError(""); }}
                onUrlChange={(v) => { setCertUrl(v); setCertUrlError(""); if (v) setCertMediaError(""); }}
                disabled={nonCertified}
              />
              {certMediaError && <ErrorMsg message={certMediaError} />}
            </div>

            <FileOrUrlField
              label="Video"
              fieldType="video"
              accept="video/*,.mp4,.mov,.avi"
              acceptLabel="MP4, MOV, AVI supported"
              urlPlaceholder="https://player.vimeo.com/..."
              fileValue={videoFile}
              urlValue={videoUrl}
              urlError={videoUrlError}
              onFileChange={setVideoFile}
              onUrlChange={(v) => { setVideoUrl(v); setVideoUrlError(""); }}
            />
          </div>
        </div>
      </Section>
    </div>

      {/* ── 6. Proportion Details ── */}
      <Section title="Proportion Details" optional>
        <div className="grid grid-cols-4 gap-5 mb-5">
          {[
            { label: "Crown Angle (°)", name: "crownAngle", ph: "e.g. 34.5" },
            { label: "Crown Height (%)", name: "crownHeight", ph: "e.g. 15.0" },
            { label: "Pavilion Angle (°)", name: "pavilionAngle", ph: "e.g. 40.8" },
            { label: "Pavilion Depth (%)", name: "pavilionHeight", ph: "e.g. 43.0" },
          ].map(({ label, name, ph }) => (
            <div key={name}>
              <FieldLabel>{label}</FieldLabel>
              <input {...register(name as keyof StockFormValues, { onBlur: trimOnBlur })} type="number" step="0.1" min={0} placeholder={ph} className={inputCls()} />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-4 gap-5">
          <div>
            <FieldLabel>Girdle Min</FieldLabel>
            <SelectField>
              <select {...register("girdleMin")} className={selectCls()}>
                <option value="">Select min</option>
                {GIRDLE_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </SelectField>
          </div>
          <div>
            <FieldLabel>Girdle Max</FieldLabel>
            <SelectField>
              <select {...register("girdleMax")} className={selectCls()}>
                <option value="">Select max</option>
                {GIRDLE_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </SelectField>
          </div>
          <div>
            <FieldLabel>Girdle Condition</FieldLabel>
            <SelectField>
              <select {...register("girdleCondition")} className={selectCls()}>
                <option value="">Select condition</option>
                {GIRDLE_COND.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </SelectField>
          </div>
          <div>
            <FieldLabel>Girdle %</FieldLabel>
            <input {...register("girdlePercentage", { onBlur: trimOnBlur })} type="number" step="0.1" placeholder="e.g. 3.5" className={inputCls()} />
          </div>
          <div>
            <FieldLabel>Culet</FieldLabel>
            <SelectField>
              <select {...register("culet")} className={selectCls()}>
                {CULET_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </SelectField>
          </div>
        </div>
      </Section>

      {/* ── 7. Additional Characteristics ── */}
      <Section title="Additional Characteristics" optional>
        <div className="grid grid-cols-5 gap-5">
          <div>
            <FieldLabel>BGM</FieldLabel>
            <SelectField>
              <select {...register("bgm")} className={`${selectCls()} bg-amber-50/50`}>
                {BGM_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </SelectField>
            <p className="text-[10.5px] text-slate-400 mt-1 italic">Auto-set from Milky &amp; Shade</p>
          </div>

          {[
            { label: "Milky", name: "milky", opts: YES_NO, ph: "Select" },
            { label: "Eye Clean", name: "eyeClean", opts: YES_NO, ph: "Select" },
            { label: "Shade", name: "shade", opts: SHADE_OPTIONS, ph: "Select shade" },
            { label: "Black Inclusion", name: "blackInclusion", opts: BLACK_INC, ph: "Select" },
          ].map(({ label, name, opts, ph }) => (
            <div key={name}>
              <FieldLabel>{label}</FieldLabel>
              <SelectField>
                <select {...register(name as keyof StockFormValues)} className={selectCls()}>
                  {!opts.includes("None") && !opts.includes("No") && <option value="">{ph}</option>}
                  {opts.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </SelectField>
            </div>
          ))}
        </div>
      </Section>

      {/* ── 8. Description ── */}
      <Section title="Description" optional>
        <textarea
          {...register("description", {
            onChange: (e) => {
              const el = e.target;
              el.value = el.value.replace(/^\s+/, "");
            },
            onBlur: trimOnBlur,
          })}
          rows={3}
          placeholder="Any additional description about this stone…"
          className="w-full px-3.5 py-2.5 text-[13px] text-slate-700 border border-slate-200 rounded-lg outline-none resize-none focus:border-[#b8924a] focus:ring-2 focus:ring-[#b8924a]/10 transition-all placeholder:text-slate-300"
        />
      </Section>

      {/* ── Actions ── */}
      <div className="flex items-center justify-end gap-3 pb-2">
        {onCancel && (
          <button type="button" onClick={onCancel}
            className="px-5 py-2.5 rounded-lg border border-slate-200 text-[13px] font-medium text-slate-600 bg-white hover:bg-slate-50 transition-colors cursor-pointer">
            Cancel
          </button>
        )}
        <button type="submit"
          className="px-6 py-2.5 rounded-lg bg-[#b8924a] text-white text-[13px] font-semibold hover:bg-[#a07840] transition-colors cursor-pointer shadow-sm border-none">
          {isEditMode ? "Update Diamond" : "Add to Inventory"}
        </button>
      </div>

    </form>
  );
}