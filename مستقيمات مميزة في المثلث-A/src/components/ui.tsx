import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  BookOpen,
  Lightbulb,
  TriangleAlert,
  FlaskConical,
  CheckCircle2,
  XCircle,
  Sparkles,
  StickyNote,
  Pencil,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  Star,
  Brain,
} from "lucide-react";
import { Tx, allowAuto } from "@/components/Math";
import { Fig, type Item } from "@/components/Scene";
import type { Kind } from "@/lib/kits";

/* ------------------------------------------------------------------ */
/*  Palette per line kind                                              */
/* ------------------------------------------------------------------ */
export const K: Record<
  Kind,
  { name: string; text: string; dark: string; bg: string; soft: string; border: string; hex: string; ring: string }
> = {
  axis: { name: "المحور", text: "text-axis", dark: "text-axis-dark", bg: "bg-axis", soft: "bg-axis-soft", border: "border-axis", hex: "#6b5cc9", ring: "ring-axis/30" },
  alt: { name: "الارتفاع", text: "text-alt", dark: "text-alt-dark", bg: "bg-alt", soft: "bg-alt-soft", border: "border-alt", hex: "#dd6a4f", ring: "ring-alt/30" },
  med: { name: "المتوسط", text: "text-med", dark: "text-med-dark", bg: "bg-med", soft: "bg-med-soft", border: "border-med", hex: "#1f9b89", ring: "ring-med/30" },
  bis: { name: "المنصِّف", text: "text-bis", dark: "text-bis-dark", bg: "bg-bis", soft: "bg-bis-soft", border: "border-bis", hex: "#d69a1c", ring: "ring-bis/30" },
};

/* ------------------------------------------------------------------ */
/*  Typography helpers                                                 */
/* ------------------------------------------------------------------ */
export function P({ children, className = "" }: { children: string; className?: string }) {
  return (
    <p className={`my-3 text-[1.02rem] leading-9 text-ink-2 ${className}`}>
      <Tx>{children}</Tx>
    </p>
  );
}

export function H({ children, kind, sub }: { children: string; kind?: Kind; sub?: string }) {
  return (
    <div className="mb-4 mt-8 first:mt-0">
      <h3 className="flex items-center gap-3 text-xl font-bold text-ink md:text-2xl">
        <span className={`inline-block h-6 w-1.5 rounded-full ${kind ? K[kind].bg : "bg-brand"}`} />
        <Tx>{children}</Tx>
      </h3>
      {sub ? (
        <p className="mt-1 pe-0 ps-[1.1rem] text-sm text-muted">
          <Tx>{sub}</Tx>
        </p>
      ) : null}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl border border-line bg-white/85 p-5 shadow-soft backdrop-blur md:p-7 ${className}`}>{children}</div>;
}

/* ------------------------------------------------------------------ */
/*  Callouts                                                           */
/* ------------------------------------------------------------------ */
type CKind = "def" | "prop" | "note" | "tip" | "warn" | "enrich" | "proof" | "ex" | "story";

const CS: Record<CKind, { label: string; icon: ReactNode; wrap: string; chip: string }> = {
  def: { label: "تعريف", icon: <BookOpen size={16} />, wrap: "border-brand/30 bg-brand-soft/70", chip: "bg-brand text-white" },
  prop: { label: "خاصّة", icon: <Star size={16} />, wrap: "border-med/30 bg-med-soft/70", chip: "bg-med text-white" },
  note: { label: "ملاحظة", icon: <StickyNote size={16} />, wrap: "border-line bg-paper-2/70", chip: "bg-ink-2 text-white" },
  tip: { label: "تلميح", icon: <Lightbulb size={16} />, wrap: "border-bis/35 bg-bis-soft/70", chip: "bg-bis text-white" },
  warn: { label: "انتبه", icon: <TriangleAlert size={16} />, wrap: "border-alt/35 bg-alt-soft/70", chip: "bg-alt text-white" },
  enrich: { label: "إثراء", icon: <Sparkles size={16} />, wrap: "border-axis/30 bg-axis-soft/70", chip: "bg-axis text-white" },
  proof: { label: "برهان", icon: <Brain size={16} />, wrap: "border-axis/30 bg-white", chip: "bg-axis-dark text-white" },
  ex: { label: "مثال", icon: <Pencil size={16} />, wrap: "border-line bg-white", chip: "bg-brand-dark text-white" },
  story: { label: "حكاية", icon: <FlaskConical size={16} />, wrap: "border-bis/30 bg-gradient-to-br from-bis-soft/80 to-white", chip: "bg-bis-dark text-white" },
};

export function Callout({
  kind = "note",
  title,
  children,
  className = "",
}: {
  kind?: CKind;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const s = CS[kind];
  return (
    <aside className={`my-5 rounded-2xl border p-4 md:p-5 ${s.wrap} ${className}`}>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-sm font-semibold ${s.chip}`}>
          {s.icon}
          {s.label}
        </span>
        {title ? (
          <span className="font-semibold text-ink">
            <Tx>{title}</Tx>
          </span>
        ) : null}
      </div>
      <div className="text-ink-2 [&_p]:my-2 [&_p]:leading-9">{children}</div>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/*  Pills / toggles                                                    */
/* ------------------------------------------------------------------ */
export function Pill({
  on,
  onClick,
  kind,
  children,
  className = "",
}: {
  on: boolean;
  onClick: () => void;
  kind?: Kind;
  children: ReactNode;
  className?: string;
}) {
  const onCls = kind ? `${K[kind].bg} border-transparent text-white shadow-md` : "bg-brand text-white border-transparent shadow-md";
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 text-[0.95rem] font-medium transition active:scale-95 ${
        on ? onCls : "border-line bg-white text-ink-2 hover:border-brand/40 hover:bg-brand-soft/60"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function Btn({
  children,
  onClick,
  kind,
  variant = "solid",
  disabled,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  kind?: Kind;
  variant?: "solid" | "soft" | "ghost";
  disabled?: boolean;
  className?: string;
}) {
  const base = kind ? K[kind] : null;
  const cls =
    variant === "solid"
      ? `${base ? base.bg : "bg-brand"} text-white shadow-md hover:brightness-110`
      : variant === "soft"
        ? `${base ? base.soft + " " + base.dark : "bg-brand-soft text-brand-dark"} hover:brightness-95`
        : "border border-line bg-white text-ink-2 hover:bg-paper-2";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-[0.95rem] font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${cls} ${className}`}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Readout chip used by the labs                                      */
/* ------------------------------------------------------------------ */
export function Stat({ label, value, kind, ok }: { label: string; value: ReactNode; kind?: Kind; ok?: boolean }) {
  const k = kind ? K[kind] : null;
  return (
    <div
      className={`rounded-2xl border px-3 py-2 text-center ${
        ok ? "border-med/40 bg-med-soft/70" : k ? `${k.soft} border-transparent` : "border-line bg-white"
      }`}
    >
      <div className="text-xs text-muted">
        <Tx>{label}</Tx>
      </div>
      <div className={`mt-0.5 text-base font-semibold ${k ? k.dark : "text-ink"}`}>{value}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Quiz                                                               */
/* ------------------------------------------------------------------ */
export type QuizQ = { q: string; opts: string[]; a: number; why: string };

export function Quiz({ items, kind, title = "اختبر نفسك" }: { items: QuizQ[]; kind?: Kind; title?: string }) {
  const [ans, setAns] = useState<(number | null)[]>(() => items.map(() => null));
  const done = ans.filter((x) => x !== null).length;
  const score = ans.filter((x, i) => x === items[i].a).length;
  const k = kind ? K[kind] : null;
  return (
    <section className="my-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h4 className="flex items-center gap-2 text-lg font-bold text-ink">
          <span className={`grid h-8 w-8 place-items-center rounded-xl text-white ${k ? k.bg : "bg-brand"}`}>
            <CheckCircle2 size={18} />
          </span>
          {title}
        </h4>
        <div className="flex items-center gap-3 text-sm text-muted">
          <span>
            <Tx>{`النتيجة: $${score}$ / $${items.length}$`}</Tx>
          </span>
          {done > 0 ? (
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1 text-brand hover:underline"
              onClick={() => setAns(items.map(() => null))}
            >
              <RotateCcw size={14} /> إعادة
            </button>
          ) : null}
        </div>
      </div>
      <div className="space-y-4">
        {items.map((it, qi) => {
          const chosen = ans[qi];
          return (
            <div key={qi} className="rounded-2xl border border-line bg-white p-4 shadow-soft">
              <div className="mb-3 flex gap-3 font-medium text-ink">
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-sm text-white ${k ? k.bg : "bg-brand"}`}>
                  <Tx>{`$${qi + 1}$`}</Tx>
                </span>
                <span className="leading-8">
                  <Tx>{it.q}</Tx>
                </span>
              </div>
              <div className="grid gap-2 md:grid-cols-2">
                {it.opts.map((o, oi) => {
                  const picked = chosen === oi;
                  const right = chosen !== null && oi === it.a;
                  const wrong = picked && oi !== it.a;
                  return (
                    <button
                      key={oi}
                      type="button"
                      disabled={chosen !== null}
                      onClick={() => setAns((p) => p.map((v, i) => (i === qi ? oi : v)))}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-start transition ${
                        right
                          ? "border-med bg-med-soft text-med-dark"
                          : wrong
                            ? "border-alt bg-alt-soft text-alt-dark"
                            : "border-line bg-paper/60 hover:border-brand/50 hover:bg-brand-soft/60 disabled:opacity-70"
                      }`}
                    >
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-current text-xs">
                        {right ? <CheckCircle2 size={16} /> : wrong ? <XCircle size={16} /> : ["أ", "ب", "ج", "د"][oi]}
                      </span>
                      <span className="leading-8">
                        <Tx>{o}</Tx>
                      </span>
                    </button>
                  );
                })}
              </div>
              {chosen !== null ? (
                <div className={`pop mt-3 rounded-xl p-3 text-[0.97rem] leading-8 ${chosen === it.a ? "bg-med-soft/70 text-med-dark" : "bg-alt-soft/70 text-alt-dark"}`}>
                  <b>{chosen === it.a ? "أحسنت! " : "ليس تماماً. "}</b>
                  <Tx>{it.why}</Tx>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Step-by-step animated figure                                       */
/* ------------------------------------------------------------------ */
export type Step = { title: string; text: string; items: Item[]; hl?: Item[] };

export function Stepper({
  steps,
  base = [],
  kind,
  w = 520,
  maxH = 380,
  alt,
}: {
  steps: Step[];
  base?: Item[];
  kind?: Kind;
  w?: number;
  maxH?: number;
  alt: string;
}) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(false);
  const timer = useRef<number | null>(null);
  const k = kind ? K[kind] : null;

  useEffect(() => {
    if (!auto) return;
    timer.current = window.setInterval(() => {
      setI((p) => {
        if (p >= steps.length - 1) {
          setAuto(false);
          return p;
        }
        return p + 1;
      });
    }, 3400);
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [auto, steps.length]);

  const items: Item[] = [...base];
  for (let s = 0; s <= i; s++) items.push(...steps[s].items);
  if (steps[i].hl) items.push(...(steps[i].hl as Item[]));

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.1fr_1fr]">
      <div className="rounded-3xl border border-line bg-white p-3 shadow-soft">
        <Fig items={items} w={w} maxH={maxH} alt={alt} grow={1.25} />
      </div>
      <div className="rounded-3xl border border-line bg-white p-5 shadow-soft">
        <div className="mb-3 flex items-center gap-1.5" aria-hidden>
          {steps.map((_, si) => (
            <button
              key={si}
              type="button"
              onClick={() => setI(si)}
              className={`h-2.5 flex-1 cursor-pointer rounded-full transition ${si <= i ? (k ? k.bg : "bg-brand") : "bg-line"}`}
              aria-label={`الخطوة ${si + 1}`}
            />
          ))}
        </div>
        <div className="mb-1 flex items-center gap-2 text-sm text-muted">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold text-white ${k ? k.bg : "bg-brand"}`}>
            <Tx>{`الخطوة $${i + 1}$ من $${steps.length}$`}</Tx>
          </span>
        </div>
        <h4 className="text-lg font-bold text-ink">
          <Tx>{steps[i].title}</Tx>
        </h4>
        <div key={i} className="rise mt-1 min-h-28 text-[1rem] leading-9 text-ink-2">
          <Tx>{steps[i].text}</Tx>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Btn variant="ghost" disabled={i === 0} onClick={() => setI((p) => Math.max(0, p - 1))}>
            <ChevronRight size={18} /> السابق
          </Btn>
          <Btn kind={kind} disabled={i === steps.length - 1} onClick={() => setI((p) => Math.min(steps.length - 1, p + 1))}>
            التالي <ChevronLeft size={18} />
          </Btn>
          <Btn
            variant="soft"
            kind={kind}
            onClick={() => {
              if (i >= steps.length - 1) setI(0);
              setAuto((a) => !a);
            }}
          >
            {auto ? <Pause size={16} /> : <Play size={16} />} {auto ? "إيقاف" : "تشغيل تلقائي"}
          </Btn>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Figure wrapper card                                                */
/* ------------------------------------------------------------------ */
export function FigCard({
  items,
  alt,
  caption,
  w,
  maxH,
  className = "",
}: {
  items: Item[];
  alt: string;
  caption?: ReactNode;
  w?: number;
  maxH?: number;
  className?: string;
}) {
  return (
    <div className={`rounded-3xl border border-line bg-white p-3 shadow-soft ${className}`}>
      <Fig items={items} alt={alt} w={w} maxH={maxH} caption={caption} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Collapsible                                                        */
/* ------------------------------------------------------------------ */
export function Reveal({ label, children, kind }: { label: string; children: ReactNode; kind?: Kind }) {
  const [open, setOpen] = useState(false);
  const k = kind ? K[kind] : null;
  return (
    <div className="my-4">
      <Btn variant="soft" kind={kind} onClick={() => setOpen((o) => !o)}>
        <Lightbulb size={16} /> {open ? "إخفاء" : label}
      </Btn>
      {open ? <div className={`pop mt-3 rounded-2xl border border-dashed p-4 ${k ? k.border : "border-brand"} bg-white`}>{children}</div> : null}
    </div>
  );
}

allowAuto(Callout, Card, Reveal);
