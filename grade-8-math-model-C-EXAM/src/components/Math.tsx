// عرض النصوص الرياضية والرسوم الهندسية المهنية للنموذج ج.
import katex from "katex";
import { memo, useMemo } from "react";
import { plainToTex } from "../lib/mathtex";

/** تحويل اللغة المبسطة إلى LaTeX. */
export function tex(src: string): string {
  return plainToTex(src.trim());
}

function render(s: string): string {
  try {
    return katex.renderToString(tex(s), { strict: "ignore", maxSize: 8, throwOnError: false });
  } catch {
    return "";
  }
}

export const MathText = memo(function MathText({ s }: { s: string }) {
  const html = useMemo(() => render(s), [s]);
  if (!html) {
    return (
      <bdi dir="ltr" className="math">
        {s.replace(/[\\$]/g, "")}
      </bdi>
    );
  }
  return <bdi dir="ltr" className="math" dangerouslySetInnerHTML={{ __html: html }} />;
});

/** نص عربي/إنجليزي فيه تعابير رياضية محصورة بين @...@ */
export const Text = memo(function Text({ s }: { s: string }) {
  return (
    <>
      {s.split("@").map((v, j) =>
        j % 2 ? <MathText key={j} s={v} /> : <span key={j}>{v}</span>,
      )}
    </>
  );
});

/** معاينة إجابة الطالب أثناء الكتابة */
export function Preview({ s }: { s: string }) {
  const text = s.trim() || "—";
  const hasArabic = /[ء-ي]/.test(text);
  return (
    <div className="preview" dir={hasArabic ? "rtl" : "ltr"}>
      {text
        .split(/([ء-يً-ْ،؛؟]+(?: [ء-يً-ْ،؛؟]+)*)/)
        .map((v, i) => (i % 2 ? <span key={i}>{v}</span> : v ? <MathText key={i} s={v} /> : null))}
    </div>
  );
}

/* ─────────────────────── الرسوم الهندسية ─────────────────────── */

type Pt = [number, number];
type Label = [string, number, number];
type FigurePath = {
  d: string;
  stroke?: string;
  dash?: boolean;
  fill?: string;
  width?: number;
};

const FIGURES: Record<number, { viewBox: [number, number]; paths: FigurePath[]; labels: Label[]; dots?: Pt[] }> = {
  // 0 — منتصعا AB و AC و BC، مع JL موازية لـ AB؛ بما أن J منتصف AC فإن L=K.
  0: {
    viewBox: [420, 330],
    paths: [
      { d: "M210 30L45 280H375Z", stroke: "var(--figure-ink)", fill: "var(--figure-wash)" },
      { d: "M127.5 155L292.5 155", stroke: "var(--figure-accent)", width: 3 },
      { d: "M127.5 155L210 280", stroke: "var(--figure-gold)", width: 2.2 },
      { d: "M292.5 155L210 280", stroke: "var(--figure-gold)", dash: true, width: 2.6 },
    ],
    labels: [
      ["A", 210, 18],
      ["B", 30, 292],
      ["C", 390, 292],
      ["I", 108, 143],
      ["J", 312, 143],
      ["K/L", 210, 307],
    ],
    dots: [
      [127.5, 155],
      [292.5, 155],
      [210, 280],
    ],
  },
  // 1 — MN موازية لـ BC بنسبة 3/5، و PQ المرسومة بخط متقطع للمقارنة.
  1: {
    viewBox: [420, 320],
    paths: [
      { d: "M210 30L45 280H375Z", stroke: "var(--figure-ink)", fill: "var(--figure-wash)" },
      { d: "M111 174L309 174", stroke: "var(--figure-accent)", width: 3 },
      { d: "M155 110L243 78", stroke: "var(--figure-gold)", dash: true, width: 2.4 },
    ],
    labels: [
      ["A", 210, 18],
      ["B", 30, 292],
      ["C", 390, 292],
      ["M", 96, 164],
      ["N", 324, 164],
      ["P", 140, 99],
      ["Q", 258, 66],
    ],
    dots: [
      [111, 174],
      [309, 174],
      [155, 110],
      [243, 78],
    ],
  },
  // 2 — AM متوسط، G بنسبة 2:1، و d عمود منصف لـ BC مع N و NB=NC.
  2: {
    viewBox: [420, 340],
    paths: [
      { d: "M140 30L40 280H360Z", stroke: "var(--figure-ink)", fill: "var(--figure-wash)" },
      { d: "M140 30L200 280", stroke: "var(--figure-accent)", width: 3 },
      { d: "M200 20V320", stroke: "var(--figure-gold)", dash: true, width: 2.4 },
      { d: "M200 80L40 280", stroke: "var(--figure-gold)", width: 1.8 },
      { d: "M200 80L360 280", stroke: "var(--figure-gold)", width: 1.8 },
      { d: "M200 266h14v14", stroke: "var(--figure-point)", width: 2.2 },
    ],
    labels: [
      ["A", 140, 18],
      ["B", 28, 292],
      ["C", 372, 292],
      ["M", 200, 302],
      ["G", 162, 190],
      ["N", 216, 72],
      ["(d)", 216, 35],
    ],
    dots: [
      [200, 280],
      [180, 196.67],
      [200, 80],
    ],
  },
};

/** رسم هندسي مرافق للسؤال */
export function Figure({ id, compact = false }: { id: number; compact?: boolean }) {
  const def = FIGURES[id];
  if (!def) return null;
  const [w, h] = def.viewBox;
  return (
    <svg
      className={compact ? "figure small" : "figure"}
      direction="ltr"
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label="الشكل المرافق"
    >
      {def.paths.map((p, i) => (
        <path
          key={i}
          d={p.d}
          fill={p.fill ?? "none"}
          stroke={p.stroke ?? "var(--figure-ink)"}
          strokeWidth={p.width ?? 2.4}
          strokeDasharray={p.dash ? "8 6" : undefined}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {(def.dots ?? []).map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={3.8} fill="var(--figure-point)" />
      ))}
      {def.labels.map(([s, x, y], i) => (
        <text
          key={i}
          x={x}
          y={y}
          textAnchor="middle"
          dominantBaseline="middle"
          className="fig-label"
          style={{ fontWeight: 700 }}
        >
          {s}
        </text>
      ))}
    </svg>
  );
}
