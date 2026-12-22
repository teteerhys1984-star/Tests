import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
  tone = "white",
}: {
  children: ReactNode;
  className?: string;
  tone?: "white" | "mist" | "sand" | "clay" | "sky" | "plum";
}) {
  const tones: Record<string, string> = {
    white: "bg-white/90 border-[#e3e8e2]",
    mist: "bg-[#eaf2ee] border-[#cfe0d6]",
    sand: "bg-[#f8f1e4] border-[#eadfc9]",
    clay: "bg-[#fbeee6] border-[#f0d5c4]",
    sky: "bg-[#e9f1f6] border-[#cddfea]",
    plum: "bg-[#efecf5] border-[#d9d3e6]",
  };
  return (
    <div className={`rounded-3xl border shadow-[0_6px_24px_-12px_rgba(43,58,66,0.25)] ${tones[tone]} ${className}`}>
      {children}
    </div>
  );
}

export function SectionTitle({ icon, children, sub }: { icon: string; children: ReactNode; sub?: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span className="grid place-items-center w-11 h-11 rounded-2xl bg-white shadow-sm border border-[#e3e8e2] text-xl">
        {icon}
      </span>
      <div>
        <h3 className="text-xl font-bold text-ink leading-tight">{children}</h3>
        {sub && <p className="text-sm text-ink/60 leading-snug">{sub}</p>}
      </div>
    </div>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  unit = "",
}: {
  label: ReactNode;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  unit?: string;
}) {
  return (
    <label className="block">
      <div className="flex items-center justify-between mb-2 text-sm">
        <span className="font-medium text-ink/80">{label}</span>
        <span dir="ltr" className="px-2.5 py-0.5 rounded-full bg-white border border-[#d9e3dc] font-semibold tabular-nums text-tealdeep">
          {Number(value.toFixed(2))}
          {unit}
        </span>
      </div>
      <div dir="ltr">
        <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      </div>
    </label>
  );
}

export function Chip({ children, ok, className = "" }: { children: ReactNode; ok?: boolean | null; className?: string }) {
  const base =
    ok === undefined || ok === null
      ? "bg-white text-ink/80 border-[#d9e3dc]"
      : ok
        ? "bg-[#dcefe3] text-[#25664a] border-[#b5dcc4]"
        : "bg-[#f7e4dc] text-[#9a4b2a] border-[#ecc6b5]";
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-sm font-medium transition-colors ${base} ${className}`}>
      {children}
    </span>
  );
}

export function Seg<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { v: T; label: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-white/80 border border-[#d9e3dc]">
      {options.map((o) => (
        <button
          key={String(o.v)}
          onClick={() => onChange(o.v)}
          className={`px-3.5 py-1.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
            value === o.v ? "bg-teal text-white shadow" : "text-ink/70 hover:bg-mist"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
