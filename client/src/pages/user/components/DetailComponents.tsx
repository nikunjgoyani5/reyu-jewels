import React from "react";
import { ExternalLink } from "lucide-react";

/* ─── Helpers ────────────────────────────────────── */
export const getSingleValue = (val: unknown): string => {
  if (val && typeof val === "object") {
    const o = val as Record<string, unknown>;
    return String(o.min ?? o.max ?? "-");
  }
  return val ? String(val) : "-";
};

export const buildMeasurement = (d: Record<string, unknown>): string | undefined => {
  const m = d.measurement as Record<string, unknown> | undefined;
  const l = d.measLength ?? getSingleValue(m?.length);
  const w = d.measWidth  ?? getSingleValue(m?.width);
  const hRaw = d.measHeight ?? m?.depth;
  const h = hRaw ? getSingleValue(hRaw) : "-";
  if (l !== "-" || w !== "-" || h !== "-") return `${l} × ${w} × ${h}`;
  return d.measurements as string | undefined;
};

/* ─── Components ─────────────────────────────────── */

export function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden shadow-sm">
      <div className="flex items-center gap-2.5 px-5 py-3.5 bg-stone-50 border-b border-stone-100">
        {icon}
        <h3 className="text-sm font-bold text-stone-600 uppercase tracking-widest">{title}</h3>
      </div>
      {children}
    </div>
  );
}

export function SectionHeading({ icon, title, meta }: { icon: React.ReactNode; title: string; meta?: string }) {
  return (
    <div className="flex items-center gap-2 px-0.5">
      {icon}
      <h2 className="text-sm font-bold text-stone-500 uppercase tracking-widest whitespace-nowrap">{title}</h2>
      <div className="flex-1 h-px bg-stone-200" />
      {meta && <span className="text-xs font-semibold text-stone-400 shrink-0">{meta}</span>}
    </div>
  );
}

export function InfoBox({ icon, label, value, highlight = false }: { icon: React.ReactNode; label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl px-3.5 py-3 min-w-0 ${highlight ? "bg-[#70563F]/5 border border-[#70563F]/15" : "bg-stone-50 border border-stone-100"}`}>
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className={highlight ? "text-[#70563F]" : "text-stone-400"}>{icon}</span>
        <p className="text-[11px] font-bold uppercase tracking-widest truncate text-stone-400">{label}</p>
      </div>
      <p className={`text-sm font-semibold truncate leading-tight ${highlight ? "text-[#70563F]" : "text-stone-800"}`}>
        {value}
      </p>
    </div>
  );
}

export function StatCard({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`rounded-xl border p-4 text-center ${accent ? "bg-[#70563F]/5 border-[#70563F]/15" : "bg-white border-stone-100"}`}>
      <p className={`text-xs font-bold uppercase tracking-widest mb-2 ${accent ? "text-[#70563F]/70" : "text-stone-400"}`}>{label}</p>
      <p className={`text-xl font-bold leading-none ${accent ? "text-[#70563F]" : "text-stone-900"}`}>{value}</p>
    </div>
  );
}

export function SpecBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-stone-50 rounded-xl px-3 py-3 min-w-0 border border-stone-100">
      <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1 truncate">{label}</p>
      <p className="text-sm font-semibold text-stone-800 truncate">{value}</p>
    </div>
  );
}

export function MiniBox({ label, value, wide = false }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={`bg-stone-50 rounded-lg px-2.5 py-2.5 min-w-0 border border-stone-100 ${wide ? "col-span-2 sm:col-span-1" : ""}`}>
      <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1 truncate">{label}</p>
      <p className="text-sm font-semibold text-stone-700 truncate">{value}</p>
    </div>
  );
}

export function LabelValue({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <span className="text-sm text-stone-400 font-medium whitespace-nowrap">
      {label}{" "}
      <span className={`font-semibold ${accent ? "text-indigo-600" : "text-stone-700"}`}>{value}</span>
    </span>
  );
}

export function FooterStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="whitespace-nowrap">
      <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-lg font-bold text-stone-900 leading-none">{value}</p>
    </div>
  );
}

export function TotalPill({ amount, label }: { amount: number; label: string }) {
  return (
    <div className="flex items-center justify-between gap-8 bg-[#70563F] rounded-2xl px-5 py-4 shadow-xl shadow-[#70563F]/30 whitespace-nowrap min-w-[240px]">
      <div className="flex flex-col gap-0.5">
        <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.25em] leading-none mb-0.5">Total</p>
        <p className="text-xs font-semibold text-white/80 leading-tight">{label}</p>
      </div>
      <p className="text-2xl font-bold text-white tracking-tight leading-none">₹{amount.toLocaleString()}</p>
    </div>
  );
}

export function Divider() {
  return <div className="h-px bg-stone-100 w-full" />;
}

export function Badge({ text, color }: { text: string; color: "indigo" | "emerald" | "amber" | "rose" | "slate" }) {
  const map: Record<string, string> = {
    indigo:  "bg-indigo-50  text-indigo-600  border-indigo-100",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-100",
    amber:   "bg-amber-50   text-amber-700   border-amber-100",
    rose:    "bg-rose-50    text-rose-600    border-rose-100",
    slate:   "bg-slate-50   text-slate-500   border-slate-100",
  };
  return (
    <span className={`text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded-lg border ${map[color]} whitespace-nowrap`}>
      {text}
    </span>
  );
}

export function StoneCard({
  idx, d, item, measureStr, certUrl, priceKey,
}: {
  idx: number;
  d: Record<string, any>;
  item: any;
  measureStr?: string;
  certUrl?: string;
  priceKey: "inquiry" | "order";
}) {
  const price = priceKey === "order"
    ? (item.finalPrice ?? item.price ?? d.totalPrice ?? 0)
    : (item.price ?? d.totalPrice ?? 0);

  const ratePerCt = priceKey === "order"
    ? (item.pricePerCarat ?? d.pricePerCt ?? d.rate ?? 0)
    : (d.pricePerCt ?? d.rate ?? 0);

  return (
    <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200">
      {/* Card Header */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-linear-to-r from-stone-50 to-white border-b border-stone-100">
        <div className="flex items-center gap-3">
          <span className="w-7 h-7 rounded-lg bg-[#70563F]/10 flex items-center justify-center text-xs font-bold text-[#70563F]">
            {idx + 1}
          </span>
          <span className="font-bold text-base text-stone-900 tracking-tight">
            {d.stoneId ?? item?.stoneId ?? "N/A"}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {certUrl && (
            <a
              href={certUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs font-semibold text-blue-500 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-all"
            >
              <ExternalLink size={12} />
              Certificate
            </a>
          )}
          {item.status && (
            <Badge
              text={item.status}
              color={
                item.status === "Pending" ? "amber" :
                item.status === "Rejected" ? "rose" :
                (item.status === "Success" || item.status === "Ordered") ? "emerald" : "slate"
              }
            />
          )}
          <span className="font-bold text-base text-[#70563F] bg-[#70563F]/10 px-3 py-1.5 rounded-lg">
            ₹{price.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 space-y-4">
        {/* Primary 4-col grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <SpecBox label="Shape"           value={d.shape ?? item?.shape ?? "—"} />
          <SpecBox label="Carat"           value={`${d.carat ?? item?.diamond?.carat ?? item?.diamondId?.carat ?? 0} CT`} />
          <SpecBox label="Color / Clarity" value={`${d.whiteColor ?? d.color ?? "—"} / ${d.clarity ?? "—"}`} />
          <SpecBox label="Quantity"        value={String(item.quantity)} />
        </div>

        <Divider />

        {/* Secondary specs */}
        {(d.cut || d.polish || d.symmetry || d.fluorIntensity || d.depth || d.table || measureStr) && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {d.cut             && <MiniBox label="Cut"    value={d.cut} />}
            {d.polish          && <MiniBox label="Polish" value={d.polish} />}
            {d.symmetry        && <MiniBox label="Sym"    value={d.symmetry} />}
            {d.fluorIntensity  && <MiniBox label="Fluor"  value={d.fluorIntensity} />}
            {d.depth           && <MiniBox label="Depth"  value={`${d.depth}%`} />}
            {d.table           && <MiniBox label="Table"  value={`${d.table}%`} />}
            {measureStr        && <MiniBox label="Meas."  value={measureStr} wide />}
          </div>
        )}

        {/* Badges */}
        {(d.growthType || d.lab || d.location || d.discount || d.milky || d.availabilityStatus) && (
          <div className="flex flex-wrap gap-2">
            {d.growthType        && <Badge text={d.growthType} color="indigo" />}
            {d.lab               && <Badge text={d.lab} color="emerald" />}
            {d.location          && <Badge text={d.location} color="amber" />}
            {d.discount          && <Badge text={d.discount ? `${d.discount}% off` : ""} color="rose" />}
            {d.milky             && <Badge text={d.milky ? `Milky: ${d.milky}` : ""} color="slate" />}
            {d.availabilityStatus && (
              <Badge text={d.availabilityStatus} color={d.availabilityStatus === "Available" ? "emerald" : "amber"} />
            )}
          </div>
        )}

        {/* Cert / Inscription */}
        {(d.certificateNumber || d.inscription) && (
          <>
            <Divider />
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {d.certificateNumber && <LabelValue label="Cert#" value={String(d.certificateNumber)} />}
              {d.inscription       && <LabelValue label="Ins#"  value={d.inscription} accent />}
            </div>
          </>
        )}

        {/* Key to Symbol */}
        {Array.isArray(d.keyToSymbol) && d.keyToSymbol.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {(d.keyToSymbol as string[]).map((sym, i) => (
              <span key={i} className="text-xs font-medium px-2.5 py-1 bg-stone-50 border border-stone-200 rounded-lg text-stone-500">
                {sym}
              </span>
            ))}
          </div>
        )}

        <Divider />

        {/* Pricing row */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-bold text-stone-400 uppercase tracking-wider">Rate / CT</p>
            {d.rapPrice > 0 && (
              <p className="text-xs text-stone-300 font-medium">Rap: ₹{(d.rapPrice as number).toLocaleString()}</p>
            )}
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-stone-800">₹{ratePerCt.toLocaleString()}</p>
            <p className="text-xs text-stone-400 font-medium">per carat</p>
          </div>
        </div>
      </div>
    </div>
  );
}
