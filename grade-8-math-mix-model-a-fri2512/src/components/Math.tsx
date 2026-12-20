// عرض النصوص الرياضية والرسوم — منقول من `src/app/math.tsx` في المصدر
// مع الإبقاء على عزل التعبيرات الرياضية باتجاه LTR.
import katex from "katex";
import { memo, useMemo } from "react";

export function tex(s: string) {
  return s
    .replace(/[\\${}&#%_~]/g, "")
    .replace(/−/g, "-")
    .replace(/([A-Z])̂/g, "\\hat{$1}")
    .replace(/√\(([^()]+)\)|√([\d.]+|[a-z])/gi, (_, a, b) => `\\sqrt{${a || b}}`)
    .replace(/\^\(([^()]+)\)|\^(-?[0-9]+)/g, (_, a, b) => `^{${a || b}}`)
    .replace(
      /(\([^()]+\)(?:\^\{[^}]+\})?|[\d.A-Za-z]+(?:\^\{[^}]+\})?)\/(\([^()]+\)|[\d.A-Za-z]+(?:\^\{[^}]+\})?)/g,
      "\\dfrac{$1}{$2}",
    )
    .replace(/cm/g, "\\,\\mathrm{cm}")
    .replace(/∥/g, "\\parallel ")
    .replace(/≅/g, "\\cong ")
    .replace(/∠/g, "\\angle ");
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

type DiagramDef = [
  path: string,
  line: string,
  labels: [string, number, number, number, number][],
  ticks?: string,
  dash?: string,
];

const diagrams: DiagramDef[] = [
  [
    "M50 180H287L364 48H127Z",
    "M50 180L364 48",
    [
      ["A", 50, 180, -18, 17],
      ["B", 287, 180, 16, 17],
      ["C", 364, 48, 16, -10],
      ["D", 127, 48, -17, -10],
    ],
  ],
  [
    "M32 238H388L139 44Z",
    "M85.5 141H263.5",
    [
      ["A", 139, 44, 0, -19],
      ["B", 32, 238, -15, 10],
      ["C", 388, 238, 14, 10],
      ["M", 85.5, 141, -22, 0],
      ["N", 263.5, 141, 20, 0],
      ["P", 210, 238, 0, 21],
    ],
    "M103 87l18 10M50 184l18 10",
  ],
  [
    "M35 265H385L119 34Z",
    "M91 111H207.67",
    [
      ["A", 119, 34, 0, -17],
      ["B", 35, 265, -17, 8],
      ["C", 385, 265, 17, 8],
      ["E", 91, 111, -19, 0],
      ["F", 207.67, 111, 20, 0],
      ["3", 85, 68, 0, 0],
      ["4", 193, 62, 0, 0],
      ["15", 210, 290, 0, 0],
    ],
  ],
  [
    "M40 270H380L120 42Z",
    "",
    [
      ["A", 120, 42, 0, -19],
      ["B", 40, 270, -17, 9],
      ["C", 380, 270, 17, 9],
      ["O", 210, 201.614, 18, -11],
      ["(d)", 315, 235, 0, 0],
      ["(d')", 235, 164, 0, 0],
    ],
    "M91 96l18 6M51 210l18 6M121 261v18M129 261v18M291 261v18M299 261v18",
    "M6 130.035L291 230.035M210 134V298",
  ],
];

export function Diagram({ g, compact = false }: { g: number; compact?: boolean }) {
  if (g < 6) return null;
  const def = diagrams[g - 6];
  if (!def) return null;
  const [path, line, labels, ticks, dash] = def;
  return (
    <svg
      className={compact ? "figure small" : "figure"}
      direction="ltr"
      viewBox={`0 0 420 ${g === 6 ? 230 : g === 7 ? 280 : 310}`}
      role="img"
      aria-label="الشكل المرافق"
    >
      <g stroke="#152e46" strokeWidth="2.4" fill="none">
        <path d={path} />
        {line ? <path stroke="#bf7421" d={line} /> : null}
        {ticks ? <path d={ticks} /> : null}
        {dash ? <path stroke="#325c52" strokeDasharray="10 6" d={dash} /> : null}
      </g>
      {labels.map(([s, x, y, dx, dy]) => (
        <g key={s}>
          {dx || dy ? <circle cx={x} cy={y} r="3.5" /> : null}
          <foreignObject x={x + dx - 21} y={y + dy - 16} width="42" height="32">
            <div
              style={{
                textAlign: "center",
                lineHeight: "32px",
                color: dx || dy ? "#a21d26" : "#10233b",
              }}
            >
              <MathText s={s} />
            </div>
          </foreignObject>
        </g>
      ))}
    </svg>
  );
}
