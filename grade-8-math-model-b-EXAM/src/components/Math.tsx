// عرض النصوص الرياضية والرسوم الهندسية.
// التعابير الرياضية تُكتب بلغة مبسّطة داخل @...@ ثم تُحوَّل إلى LaTeX وتُعرض
// عبر KaTeX داخل عنصر <bdi dir="ltr"> معزول اتجاهياً، فلا تُعاد ترتيب الأرقام
// أو الكسور أو الأسس بسبب سياق العربية RTL.
import katex from "katex";
import { memo, useMemo } from "react";
import { plainToTex } from "../lib/mathtex";

/**
 * تحويل اللغة المبسّطة إلى LaTeX.
 * المدعوم: الأرقام والحروف، + - * / ^ والأقواس، √(...)/√n، × ÷ ∥ ≅ ∠ ≤ ≥، و cm.
 */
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

const FIGURES: Record<
  number,
  { viewBox: [number, number]; paths: { d: string; stroke?: string; dash?: boolean }[]; labels: Label[]; dots?: Pt[] }
> = {
  // 0 — مثلثان متقابلان بالرأس. بإحداثيات 20px/cm:
  // AM = ME = 5cm و BM = MF = 7cm، مع بقاء A,M,E و B,M,F على استقامتين.
  0: {
    viewBox: [400, 300],
    paths: [
      { d: "M120 90L280 210", stroke: "var(--figure-accent)" },
      { d: "M120 265L280 35", stroke: "var(--figure-accent)" },
      { d: "M120 90L120 265", stroke: "var(--figure-ink)" },
      { d: "M280 210L280 35", stroke: "var(--figure-ink)" },
    ],
    labels: [
      ["A", 108, 82],
      ["B", 108, 273],
      ["E", 292, 218],
      ["F", 292, 27],
      ["M", 200, 137],
    ],
    dots: [
      [120, 90],
      [120, 265],
      [280, 210],
      [280, 35],
      [200, 150],
    ],
  },
  // 1 — مثلث مع منتصفات أضلاعه I و J و K؛ تُرسم أضلاع الرباعي IJCK.
  1: {
    viewBox: [400, 300],
    paths: [
      { d: "M200 30L40 260H360Z", stroke: "var(--figure-ink)" },
      { d: "M120 145L280 145", stroke: "var(--figure-accent)" },
      { d: "M120 145L200 260", stroke: "var(--figure-accent)" },
      { d: "M280 145L360 260", stroke: "var(--figure-accent)" },
    ],
    labels: [
      ["A", 200, 22],
      ["B", 32, 268],
      ["C", 368, 268],
      ["I", 110, 137],
      ["J", 290, 137],
      ["K", 200, 272],
    ],
    dots: [
      [120, 145],
      [280, 145],
      [200, 260],
    ],
  },
  // 2 — طاليس: M و N بعد ثلث المسار من A إلى B و C، لذا MN ∥ BC.
  2: {
    viewBox: [400, 300],
    paths: [
      { d: "M200 30L40 260H360Z", stroke: "var(--figure-ink)" },
      { d: "M146.67 106.67L253.33 106.67", stroke: "var(--figure-accent)" },
    ],
    labels: [
      ["A", 200, 22],
      ["B", 32, 268],
      ["C", 368, 268],
      ["M", 137, 99],
      ["N", 263, 99],
    ],
    dots: [
      [146.67, 106.67],
      [253.33, 106.67],
    ],
  },
  // 3 — متوسط ومركز ثقل ومحور ضلع: M منتصف BC، وG تقسم AM بنسبة 2:1
  3: {
    viewBox: [400, 330],
    paths: [
      { d: "M150 30L40 280H360Z", stroke: "var(--figure-ink)" },
      { d: "M150 30L200 280", stroke: "var(--figure-accent)" },
      { d: "M200 20V315", stroke: "var(--figure-point)", dash: true },
      { d: "M200 266h14v14", stroke: "var(--figure-point)" },
    ],
    labels: [
      ["A", 150, 30],
      ["B", 40, 280],
      ["C", 360, 280],
      ["M", 200, 280],
      ["G", 183, 197],
      ["(d)", 214, 42],
    ],
    dots: [
      [200, 280],
      [183, 197],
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
          fill="none"
          stroke={p.stroke ?? "var(--figure-ink)"}
          strokeWidth={2.4}
          strokeDasharray={p.dash ? "8 6" : undefined}
        />
      ))}
      {(def.dots ?? []).map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={3.4} fill="var(--figure-point)" />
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
