// عرض النصوص الرياضية والرسوم — منقول من `src/app/notation.tsx` في المصدر
// مع الإبقاء على عزل التعبيرات الرياضية باتجاه LTR (bdi + .math).
import katex from "katex";
import { memo, useMemo } from "react";

/** تحويل النص الرياضي إلى LaTeX (نفس تحويلات المصدر في notation.tsx) */
export function toTex(s: string): string {
  return s
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/−/g, "-")
    .replace(/[\\${}]/g, (c) => (c === "{" || c === "}" ? c : ""))
    .replace(/\^\((-?\d+)\)/g, "^{$1}")
    .replace(/\^(-?\d+)/g, "^{$1}")
    .replace(/√(\d+|\([^()]+\))/g, "\\sqrt{$1}")
    .replace(/√/g, "\\surd ")
    .replace(/×/g, "\\times ")
    .replace(/÷/g, "\\div ")
    .replace(/∠([A-Z]{3})/g, "\\widehat{$1}")
    .replace(/∥/g, "\\parallel ")
    .replace(/%/g, "\\%")
    .replace(/cm/g, "\\,\\mathrm{cm}")
    .replace(/^\{(.+)\}\/\{(.+)\}$/, "\\dfrac{$1}{$2}")
    .replace(/([A-Z]+|\d+)\/([A-Z]+|\d+)/g, "\\dfrac{$1}{$2}");
}

function render(s: string): string {
  try {
    return katex.renderToString(toTex(s), { strict: "ignore", maxExpand: 200, maxSize: 4 });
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
  return <bdi className="math" dir="ltr" dangerouslySetInnerHTML={{ __html: html }} />;
});

/** نص عربي/إنجليزي فيه تعابير رياضية محصورة بين ~...~ */
export const Text = memo(function Text({ s }: { s: string }) {
  return (
    <>
      {s.split("~").map((v, i) => (i % 2 ? <MathText key={i} s={v} /> : v))}
    </>
  );
});

/** معاينة إجابة الطالب أثناء الكتابة (المقاطع العربية تبقى RTL والرياضية LTR) */
export const Answer = memo(function Answer({ s }: { s: string }) {
  return (
    <>
      {s.split(/([\u0600-\u06ff]+)/g).map((v, i) => (i % 2 || !v.trim() ? v : <MathText key={i} s={v.replace(/\s/g, "")} />))}
    </>
  );
});

/** إحداثيات الرسوم الأربعة كما في المصدر (g = 6..9) */
interface Figure {
  path: string;
  extra: string;
  points: [number, number][];
  labels: string;
  xy: [number, number][];
}

const figures: Figure[] = [
  {
    path: "M36 128H428L330 228L134 28Z",
    extra: "",
    points: [
      [36, 128],
      [428, 128],
      [330, 228],
      [134, 28],
      [232, 128],
    ],
    labels: "B F E A M 7 7 5 5",
    xy: [
      [16, 128],
      [448, 128],
      [330, 247],
      [134, 12],
      [232, 106],
      [134, 150],
      [330, 108],
      [164, 82],
      [306, 178],
    ],
  },
  {
    path: "M60 214H400L162 30Z M81 162l10 12 M132 70l10 12 M211 82l12 -14 M218 87l12 -14 M330 174l12 -14 M337 179l12 -14",
    extra: "M111 122H281",
    points: [
      [60, 214],
      [400, 214],
      [162, 30],
      [111, 122],
      [281, 122],
      [230, 214],
    ],
    labels: "B C A I J K 10cm",
    xy: [
      [42, 220],
      [417, 220],
      [162, 13],
      [90, 122],
      [302, 120],
      [230, 237],
      [323, 240],
    ],
  },
  {
    path: "M64 220H400L145 28Z",
    extra: "M118 92H230",
    points: [
      [64, 220],
      [400, 220],
      [145, 28],
      [118, 92],
      [230, 92],
    ],
    labels: "B C A M N 2 3 9",
    xy: [
      [46, 224],
      [417, 224],
      [145, 12],
      [98, 92],
      [250, 92],
      [114, 50],
      [201, 49],
      [232, 243],
    ],
  },
  {
    path: "M82 220H382L184 28Z M157 212v16 M307 212v16 M232 206h14v14",
    extra: "M184 28L232 220",
    points: [
      [82, 220],
      [382, 220],
      [184, 28],
      [232, 220],
      [216, 156],
    ],
    labels: "B C A M G (d)",
    xy: [
      [64, 225],
      [401, 225],
      [184, 12],
      [250, 239],
      [198, 156],
      [256, 23],
    ],
  },
];

export function Diagram({ g }: { g: number }) {
  const f = figures[g - 6];
  if (!f) return null;
  return (
    <div className="diagram" dir="ltr">
      <svg viewBox="0 0 464 264" role="img" aria-label="الشكل المرافق">
        <path d={f.path} fill="none" stroke="#17354d" strokeWidth="2.4" />
        {f.extra ? <path d={f.extra} stroke="#b46c20" strokeWidth="2.4" /> : null}
        {g === 9 && <path d="M232 14V254" stroke="green" strokeDasharray="8 4" strokeWidth="2" />}
        {f.points.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3.5" />
        ))}
      </svg>
      {f.labels.split(" ").map((s, i) => (
        <span
          key={i}
          style={{
            left: `${f.xy[i]![0] / 4.64}%`,
            top: `${f.xy[i]![1] / 2.64}%`,
            color: i < f.points.length ? "#ae2222" : "#123",
          }}
        >
          <MathText s={s} />
        </span>
      ))}
    </div>
  );
}
