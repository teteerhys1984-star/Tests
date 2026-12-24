import { useRef, useState } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { Undo2, Delete, Keyboard, CornerDownLeft } from "lucide-react";
import { questions, normalize, id, isChoice, type Work } from "./exam";

export function M({ s }: { s: string }) {
  if (/[ء-ي]/.test(s))
    return (
      <bdi>
        <T s={s} />
      </bdi>
    );
  const tex = s
    .replace(/[^A-Za-z0-9ÂĈ\u0302….,:+×÷=°<>∥⊥∠□\-−/()[\] \n]/g, "")
    .replace(/([\d□…]+)\/([\d□…]+)/g, "\\dfrac{$1}{$2}")
    .replace(/cm/g, "\\,\\mathrm{cm}")
    .replace(/°/g, "^{\\circ}")
    .replace(/Â/g, "\\widehat{A}")
    .replace(/Ĉ/g, "\\widehat{C}")
    .replace(/([A-Za-z])\u0302/g, "\\widehat{$1}")
    .replace(/ /g, "\\,");
  try {
    return (
      <bdi
        dir="ltr"
        dangerouslySetInnerHTML={{
          __html: katex.renderToString(tex, { output: "html", strict: false }),
        }}
      />
    );
  } catch {
    return <bdi dir="ltr">{s}</bdi>;
  }
}
export function T({ s }: { s: string }) {
  return <>{s.split("$").map((p, i) => (i % 2 ? <M key={i} s={p} /> : p))}</>;
}
/* نص عربي يحوي أرقاماً/رموزاً لاتينية: نعزل كل رمز في سياق LTR */
export function B({ s }: { s: string }) {
  return (
    <>
      {s.split(/([A-Za-z0-9][A-Za-z0-9/.:×=+<>()–-]*)/).map((p, i) =>
        i % 2 ? (
          <bdi key={i} dir="ltr">
            {p}
          </bdi>
        ) : (
          p
        ),
      )}
    </>
  );
}
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
function L({ x, y, t }: { x: number; y: number; t: string }) {
  return (
    <foreignObject
      x={x - 36}
      y={y - 16}
      width="72"
      height="32"
      pointerEvents="none"
    >
      <div style={{ textAlign: "center", fontSize: 14, lineHeight: "32px" }}>
        <M s={t} />
      </div>
    </foreignObject>
  );
}

/* خط أعداد مقسّم إلى عشرة أجزاء متساوية */
function NumLine({
  from,
  to,
  pts,
}: {
  from: string;
  to: string;
  pts: [string, number][];
}) {
  const x = (k: number) => 30 + 36 * k;
  return (
    <svg className="fig" viewBox="0 0 420 120" style={{ direction: "ltr" }}>
      <path
        stroke="#234"
        fill="none"
        strokeWidth="1.6"
        d="M12 66H400M394 60l8 6-8 6"
      />
      {seq(11).map((k) => (
        <path
          key={k}
          stroke="#234"
          strokeWidth={k % 5 === 0 ? 2 : 1.4}
          d={`M${x(k)} ${66 - (k % 5 === 0 ? 11 : 7)}V${66 + (k % 5 === 0 ? 11 : 7)}`}
        />
      ))}
      <L x={x(0)} y={96} t={from} />
      <L x={x(10)} y={96} t={to} />
      {pts.map(([n, k]) => (
        <g key={n}>
          <circle cx={x(k)} cy={66} r="6" fill="#fb774a" />
          <L x={x(k)} y={38} t={n} />
        </g>
      ))}
    </svg>
  );
}

const MUSEUMS: [string, string][] = [
  ["A", "2 305 410"],
  ["B", "2 350 140"],
  ["C", "987 654"],
  ["D", "2 305 041"],
  ["E", "1 120 000"],
];
const DEC_ROWS: [string, string][] = [
  ["37/100", "?0"],
  ["?1", "0.05"],
  ["3/20", "?2"],
];

export function Figure({
  i,
  w = {},
  edit,
}: {
  i: number;
  w?: Work;
  edit?: unknown;
}) {
  void edit;
  const fig = questions[i].fig;
  if (!fig) return null;
  if (fig === "nl1")
    return (
      <NumLine
        from="0"
        to="1"
        pts={[
          ["P", 3],
          ["Q", 6],
          ["R", 8],
        ]}
      />
    );
  if (fig === "nl2")
    return (
      <NumLine
        from="0.20"
        to="0.30"
        pts={[
          ["A", 3],
          ["B", 8],
        ]}
      />
    );
  if (fig === "museums")
    return (
      <table className="data">
        <tbody>
          <tr>
            <th>المتحف</th>
            <th>عدد الزوّار</th>
          </tr>
          {MUSEUMS.map(([a, b]) => (
            <tr key={a}>
              <td>
                <M s={a} />
              </td>
              <td>
                <M s={b} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  if (fig === "dec") {
    const cell = (c: string) => {
      if (!c.startsWith("?")) return <M s={c} />;
      const j = Number(c[1]);
      const v = w[id(i, j)];
      return (
        <button
          disabled={!edit}
          aria-label={`الخلية ${j + 1}`}
          onClick={() => document.getElementById(`entry-${j}`)?.focus()}
        >
          {v ? <M s={normalize(v)} /> : "…"}
        </button>
      );
    };
    return (
      <table className="data">
        <tbody>
          <tr>
            <th>الكسر العادي</th>
            <th>العدد العشري</th>
          </tr>
          {DEC_ROWS.map(([a, b], n) => (
            <tr key={n}>
              <td>{cell(a)}</td>
              <td>{cell(b)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  if (fig === "rect")
    /* المستطيل ABCD: A أسفل اليسار، B أسفل اليمين، C أعلى اليمين، D أعلى اليسار — المقياس 30 وحدة لكل 1 cm */
    return (
      <svg className="fig" viewBox="0 0 420 230" style={{ direction: "ltr" }}>
        <path
          stroke="#13536b"
          strokeWidth="2.5"
          fill="#f2fbfb"
          d="M70 170H340V50H70Z"
        />
        <path
          stroke="#13536b"
          strokeWidth="1.8"
          fill="none"
          d="M84 170V156H70 M199 164l8 6-8 6 M199 44l8 6-8 6 M64 118l6-8 6 8 M64 106l6-8 6 8 M334 118l6-8 6 8 M334 106l6-8 6 8"
        />
        <L x={50} y={190} t="A" />
        <L x={360} y={190} t="B" />
        <L x={360} y={30} t="C" />
        <L x={50} y={30} t="D" />
        <L x={205} y={202} t="9 cm" />
        <L x={392} y={110} t="4 cm" />
      </svg>
    );
  if (fig === "sq")
    /* المستطيل ABCD (10×4) ويحوي المربّع AEFD (ضلعه 4): 30 وحدة لكل 1 cm */
    return (
      <svg className="fig" viewBox="-30 0 450 236" style={{ direction: "ltr" }}>
        <path fill="#e1f7f2" d="M40 50H160V170H40Z" />
        <path
          stroke="#13536b"
          strokeWidth="2.5"
          fill="none"
          d="M40 50H340V170H40Z M160 50V170"
        />
        <path
          stroke="#13536b"
          strokeWidth="1.8"
          fill="none"
          d="M54 50V64H40 M54 170V156H40 M100 43V57 M33 110H47 M40 198V206H340V198"
        />
        <L x={22} y={38} t="A" />
        <L x={160} y={30} t="E" />
        <L x={358} y={38} t="B" />
        <L x={358} y={184} t="C" />
        <L x={22} y={184} t="D" />
        <L x={160} y={190} t="F" />
        <L x={95} y={22} t="4 cm" />
        <L x={190} y={224} t="10 cm" />
        <L x={2} y={110} t="4 cm" />
      </svg>
    );
  return null;
}

type Edit = (key: string, v: string) => void;
export function Panel({ i, w, edit }: { i: number; w: Work; edit: Edit }) {
  const q = questions[i];
  const all = q.fields.map((f, j) => ({ ...f, j }));
  const texts = all.filter((f) => !isChoice(f.kind));
  const pad = texts.length > 0;
  const list = [
    ...(pad && !texts.some((f) => f.kind === "step")
      ? [
          {
            label: "مساحة للحساب",
            j: 9,
            kind: "step",
            marks: 0,
            key: "",
            options: [] as string[],
          },
        ]
      : []),
    ...all,
  ];
  const [active, select] = useState(texts[0]?.j ?? 9);
  const refs = useRef<Record<number, HTMLTextAreaElement | null>>({});
  const history = useRef<Record<number, string[]>>({});
  const key = id(i, active),
    v = w[key] || "";
  function change(j: number, s: string) {
    const k = id(i, j);
    (history.current[j] ??= []).push(w[k] || "");
    edit(
      k,
      s
        .replace(/[٠-٩]/g, (x) => String(x.charCodeAt(0) - 1632))
        .replace(/٫/g, ".")
        .replace(/[*]/g, "×")
        .replace(/[$\\]/g, ""),
    );
  }
  function focus(j: number) {
    select(j);
    refs.current[j]?.focus();
  }
  function insert(t: string) {
    const el = refs.current[active];
    if (!el) return;
    let a = el.selectionStart,
      b = el.selectionEnd;
    if (t === "undo") {
      const old = history.current[active]?.pop();
      if (old !== undefined) edit(key, old);
      el.focus();
      return;
    }
    if (t === "del") {
      if (a === b) a = Math.max(0, a - 1);
      t = "";
    }
    if (t === "□/□" && /\d$/.test(v.slice(0, a))) t = "/";
    if (t === "□ □/□" && /\d$/.test(v.slice(0, a))) t = " ";
    let end = a + t.length;
    if (v[a] === "□" && /^\d$/.test(t)) b = a + 1;
    if (v.slice(a, a + 2) === "/□" && t === "□/□") {
      el.focus();
      el.setSelectionRange(a + 1, a + 1);
      return;
    }
    if (t === "□/□" || t === "□ □/□") end = a;
    change(active, v.slice(0, a) + t + v.slice(b));
    el.focus();
    requestAnimationFrame(() => el.setSelectionRange(end, end));
  }
  const extra = q.pad ?? [">", "<"];
  const kinds: Record<string, string> = {
    reason: "اكتب تعليلك هنا",
    step: "اكتب خطواتك هنا",
    order: "مثال: A > B > C",
  };
  return (
    <div className={"tools" + (pad ? "" : " nopad")}>
      {pad && (
        <div className="pad">
          <div className="row">
            <Keyboard size={20} /> لوحة الرياضيات
          </div>
          <small>الأعداد والعمليات</small>
          <div className="keys">
            {[
              "7",
              "8",
              "9",
              "÷",
              "×",
              "4",
              "5",
              "6",
              "+",
              "−",
              "1",
              "2",
              "3",
              "(",
              ")",
              "0",
              ".",
              "=",
              "□/□",
              "del",
            ].map((t) => (
              <button
                key={t}
                aria-label={t === "del" ? "حذف" : t === "□/□" ? "كسر" : t}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insert(t)}
              >
                {t === "del" ? <Delete size={19} /> : <M s={t} />}
              </button>
            ))}
          </div>
          {extra.length > 0 && (
            <>
              <small>الرموز</small>
              <div className="keys">
                {extra.map((t) => (
                  <button
                    key={t}
                    aria-label={t === "□ □/□" ? "عدد مركب" : t}
                    title={t === "□ □/□" ? "عدد مركب" : undefined}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => insert(t)}
                  >
                    <M s={t} />
                  </button>
                ))}
              </div>
            </>
          )}
          {v.includes("□") && (
            <button
              className="fraction-next"
              onClick={() => {
                focus(active);
                const n = v.indexOf("□");
                refs.current[active]?.setSelectionRange(n, n);
              }}
            >
              الانتقال للخانة الفارغة
            </button>
          )}
          <div className="row actions">
            <button onClick={() => insert("undo")}>
              <Undo2 size={16} /> تراجع
            </button>
            <button onClick={() => insert(" ")}>مسافة</button>
            <button onClick={() => insert("\n")}>
              <CornerDownLeft size={16} /> سطر
            </button>
          </div>
        </div>
      )}
      <div className="workspace">
        {list.map(({ j, label, marks, kind, options }) => {
          const s = w[id(i, j)] || "";
          if (isChoice(kind))
            return (
              <div key={j} className="field">
                <span>
                  <T s={label} />
                  {!!marks && <small> · {marks} د</small>}
                </span>
                <div className="opts">
                  {options.map((o) => (
                    <button
                      key={o}
                      className={s === o ? "filled" : ""}
                      aria-pressed={s === o}
                      onClick={() => edit(id(i, j), o)}
                    >
                      <M s={o} />
                    </button>
                  ))}
                </div>
              </div>
            );
          const text = kind === "reason";
          return (
            <label key={j} className={active === j ? "current" : ""}>
              <span>
                <T s={label} />
                {!!marks && <small> · {marks} د</small>}
              </span>
              <textarea
                dir={text ? "rtl" : "ltr"}
                ref={(el) => {
                  refs.current[j] = el;
                }}
                id={`entry-${j}`}
                rows={kind === "step" ? 4 : text ? 3 : 1}
                maxLength={500}
                placeholder={kinds[kind] || "اكتب إجابتك"}
                onFocus={() => select(j)}
                value={s}
                onChange={(e) => change(j, e.target.value)}
              />
              {s && (!text || !/[ء-ي]/.test(s)) && (
                <div dir="ltr" className="preview">
                  {s.split("\n").map((t, n) => (
                    <div key={n}>
                      <M s={normalize(t)} />
                    </div>
                  ))}
                </div>
              )}
            </label>
          );
        })}
      </div>
    </div>
  );
}
