import katex from "katex";
import "katex/dist/katex.min.css";
import { useState } from "react";
import type { Work } from "./grade";
export function M({ s }: { s: string }) {
  let x = s
    .replace(/[^a-zA-Z0-9\s.+\-−×*÷=<>≠,():/°∠…□\[\]]/g, "")
    .replace(/([\d.…□]+)\/([\d.□]+)/g, "\\dfrac{$1}{$2}")
    .replace(/ /g, "\\,")
    .replace(/[×*]/g, "\\times ")
    .replace(/÷/g, "\\div ")
    .replace(/cm/gi, "\\mathrm{cm}")
    .replace(/°/g, "^{\\circ}")
    .replace(/∠/g, "\\angle ")
    .replace(/…/g, "\\dots ")
    .replace(/□/g, "\\square ");
  try {
    return (
      <bdi
        dir="ltr"
        dangerouslySetInnerHTML={{
          __html: katex.renderToString(x, { output: "html", strict: false }),
        }}
      />
    );
  } catch {
    return <bdi dir="ltr">{s}</bdi>;
  }
}
export function Text({ s }: { s: string }) {
  return <>{s.split("|").map((x, i) => (i % 2 ? <M key={i} s={x} /> : x))}</>;
}
export function Value({ s }: { s: string }) {
  return (
    <>
      {s
        .split(/([\u0600-\u06ff\n]+)/)
        .map((a, i) => (i % 2 ? a : <M key={i} s={a} />))}
    </>
  );
}
function label(x: number, y: number, s: string, red = false) {
  return (
    <foreignObject key={s + x + y} x={x - 29} y={y - 13} width="58" height="26">
      <div
        style={{
          textAlign: "center",
          fontSize: 14,
          color: red ? "#ac3733" : "#182b43",
        }}
      >
        <M s={s} />
      </div>
    </foreignObject>
  );
}
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
export function Figure({
  g,
  answers,
  i,
  change,
}: {
  g: number;
  answers?: Work[];
  i?: number;
  change?: (w: Work) => void;
}) {
  const [point, set] = useState("A");
  if (![2, 6, 7, 8].includes(g)) return null;
  const names = i === 11 ? ["D"] : ["A", "B", "C"];
  const selected = i === 11 ? "D" : point;
  const data = { ...answers?.[10], ...answers?.[11] };
  const pts = "ABCD".split("").map((k) => {
    const v = data[k];
    if (!v) return null;
    const [x, y] = v.replace(/[()]/g, "").split(",").map(Number);
    return { x: 44 + x * 43, y: 241 - y * 43, k };
  });
  const put = (x: number, y: number) => {
    change?.({ [selected]: `(${x},${y})` });
    if (i === 10) set(point === "A" ? "B" : point === "B" ? "C" : "A");
  };
  return (
    <div className="figure">
      {g === 2 && change && (
        <>
          <small>اختر النقطة ثم اضغط على تقاطع في الشبكة.</small>
          <div className="row justify-center" dir="ltr">
            {names.map((n) => (
              <button
                key={n}
                className={selected === n ? "active" : ""}
                onClick={() => set(n)}
              >
                {n} {data[n]}
              </button>
            ))}
            <button onClick={() => change({ [selected]: "" })}>مسح</button>
          </div>
        </>
      )}
      <svg
        style={{ direction: "ltr" }}
        viewBox={g === 2 ? "0 0 354 282" : "0 0 368 222"}
        role="img"
        aria-label={
          ["شبكة الإحداثيات", "زوار المكتبة", "متوازي الأضلاع", "مستطيل ومربع"][
            [2, 6, 7, 8].indexOf(g)
          ]
        }
      >
        {g === 2 && (
          <>
            {seq(7).map((x) => (
              <g key={x}>
                <path d={`M${44 + x * 43} 26v215`} stroke="#c5d5e3" />
                {x > 0 && label(44 + 43 * x, 261, "" + x)}
              </g>
            ))}
            {seq(6).map((y) => (
              <g key={y}>
                <path d={`M44 ${241 - y * 43}h258`} stroke="#c5d5e3" />
                {label(
                  y ? 20 : 29,
                  y ? 241 - y * 43 : 261,
                  y ? "" + y : "O(0,0)",
                )}
              </g>
            ))}
            <path
              d="M39 17l5-8 5 8M44 9V241H324l-8-5m8 5-8 5"
              stroke="#163451"
              fill="none"
              strokeWidth="2"
            />
            {pts.map((p, j) => {
              const b = pts[(j + 1) % 4];
              return (
                p && (
                  <g key={p.k}>
                    {b && (
                      <line
                        x1={p.x}
                        y1={p.y}
                        x2={b.x}
                        y2={b.y}
                        stroke="#118e88"
                        strokeWidth="2"
                      />
                    )}
                    <circle cx={p.x} cy={p.y} r="6" fill="#fa7825" />
                    {label(p.x + 12, p.y - 13, p.k, true)}
                  </g>
                )
              );
            })}
            {change &&
              seq(42).map((n) => (
                <circle
                  key={n}
                  cx={44 + (n % 7) * 43}
                  cy={241 - Math.floor(n / 7) * 43}
                  r="19"
                  fill="transparent"
                  className="cursor-pointer hover:fill-orange-200/50"
                  onClick={() => put(n % 7, Math.floor(n / 7))}
                />
              ))}
          </>
        )}
        {g === 6 && (
          <>
            {seq(6).map((n) => (
              <g key={n}>
                <path
                  d={`M34 ${184 - n * 32}h318M${52 + n * 57} 24v160`}
                  stroke="#d0dce3"
                />
                {label(16, 184 - n * 32, "" + n * 5)}
                {label(52 + n * 57, 203, "" + (2020 + n))}
              </g>
            ))}
            <path d="M34 24v160h320" fill="none" stroke="#234358" />
            <polyline
              points="52,120 109,152 166,88 223,56 280,88 337,56"
              fill="none"
              stroke="#147b83"
              strokeWidth="3"
            />
            {[120, 152, 88, 56, 88, 56].map((y, n) => (
              <circle key={n} cx={52 + n * 57} cy={y} r="4" fill="#193952" />
            ))}
          </>
        )}
        {g === 7 && (
          <>
            <path
              d="M108 42H324L252 166.707H36Z"
              stroke="#21556c"
              strokeWidth="2.6"
              fill="none"
            />
            {label(98, 31, "A", true)}
            {label(334, 32, "B", true)}
            {label(260, 181, "C", true)}
            {label(29, 181, "D", true)}
            {label(216, 23, "6 cm")}
            {label(318, 111, "4 cm")}
            {label(69, 151, "60°")}
          </>
        )}
        {g === 8 && (
          <>
            <path
              d="M32 29H272V179H32ZM272 119H332V179H272"
              stroke="#21556c"
              strokeWidth="2.6"
              fill="none"
            />
            {label(22, 17, "A", true)}
            {label(272, 15, "B", true)}
            {label(272, 195, "C", true)}
            {label(25, 195, "D", true)}
            {label(259, 112, "E", true)}
            {label(341, 109, "F", true)}
            {label(340, 195, "G", true)}
            {label(152, 198, "8 cm")}
            {label(300, 74, "3 cm")}
            {label(350, 149, "2 cm")}
          </>
        )}
      </svg>
    </div>
  );
}
