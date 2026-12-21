import { useRef, useState } from "react";
import { Delete, Undo2, Calculator, PenLine } from "lucide-react";
import { qs, group } from "./exam";
import { fields, digits, type Work } from "./grade";
import { Value, M } from "./Figures";
export const labels: Work = {
  rule: "القانون أو العلاقة الرياضية",
  sub: "التعويض",
  steps: "خطوات الحل والحساب",
  unit: "وحدة القياس",
};
export function Table({
  w,
  choose,
  active,
}: {
  w: Work;
  choose?: (s: string) => void;
  active?: string;
}) {
  return (
    <div className="overflow-x-auto">
      <table>
        <tbody>
          <tr>
            <th>العام</th>
            {[2020, 2021, 2022, 2023, 2024, 2025].map((y) => (
              <td key={y}>
                <M s={String(y)} />
              </td>
            ))}
          </tr>
          <tr>
            <th>عدد الزوّار بالآلاف</th>
            {["2020", "5", "2022", "2023", "15", "20"].map((s, i) => (
              <td key={i}>
                {[0, 2, 3].includes(i) ? (
                  choose ? (
                    <button
                      className={active === s ? "active" : ""}
                      onClick={() => choose(s)}
                    >
                      <M s={w[s] || "…"} />
                    </button>
                  ) : (
                    <M s={w[s] || "…"} />
                  )
                ) : (
                  <M s={s} />
                )}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
export default function Editor({
  i,
  w,
  change,
}: {
  i: number;
  w: Work;
  change: (v: Work) => void;
}) {
  const q = qs[i],
    g = group(i),
    explain = [21, 22, 24].includes(i),
    formula = [23, 28].includes(i),
    ends = q.options || i === 10 ? [] : fields(i).filter((x) => x !== "D");
  const [active, set] = useState(ends[0] || "steps");
  const refs = useRef<Record<string, HTMLTextAreaElement | null>>({}),
    history = useRef<{ k: string; v: string }[]>([]);
  const [tab, select] = useState(0);
  function write(k: string, v: string) {
    history.current.push({ k, v: w[k] || "" });
    change({ [k]: digits(v).replace(/[$\\]/g, "") });
  }
  function focus(k: string, p?: number, end = p) {
    set(k);
    const el = refs.current[k];
    el?.focus({ preventScroll: true });
    if (p != null) requestAnimationFrame(() => el?.setSelectionRange(p, end!));
  }
  function insert(x: string) {
    const el = refs.current[active];
    if (!el) return;
    const v = el.value;
    let l = el.selectionStart,
      r = el.selectionEnd;
    if (x === "del") {
      if (l === r) l = Math.max(l - 1, 0);
      x = "";
    }
    if (x === "□/□" && l === r && /\d$/.test(v.slice(0, l))) x = "/□";
    const pos = x.indexOf("□"),
      result = v.slice(0, l) + x + v.slice(r);
    write(active, result);
    const next = pos >= 0 ? l + pos : l + x.length;
    focus(active, next, next + (result[next] === "□" ? 1 : 0));
  }
  const keys = [
    [
      "7",
      "8",
      "9",
      "÷",
      "(",
      "4",
      "5",
      "6",
      "×",
      ")",
      "1",
      "2",
      "3",
      "−",
      "=",
      "0",
      ". ",
      ",",
      "+",
      "□/□",
    ],
    [
      "<",
      ">",
      "=",
      "≠",
      "□/□",
      "(",
      ")",
      "[",
      "]",
      ",",
      "+",
      "−",
      "×",
      "÷",
      ".",
      ...(g >= 7
        ? ["∠", "°", "cm", ..."ABCDEFG"]
        : g === 2 || i === 6
          ? [..."ABCD"]
          : i === 2
            ? ["°", "∠"]
            : []),
    ],
  ];
  return (
    <div className="workspace">
      <div className="stages">
        <h3 className="row">
          <PenLine size={19} /> مساحة الحل
        </h3>
        {[...(formula ? ["rule", "sub"] : []), "steps", ...ends].map((k) => {
          const val = w[k] || "";
          const title =
            k === "steps"
              ? explain
                ? "التعليل"
                : q.options || i === 10
                  ? "مسودة الحل"
                  : labels.steps
              : labels[k] || k;
          return (
            <label
              className={"stage " + (active === k ? "chosen" : "")}
              key={k}
            >
              <span>{title}</span>
              <textarea
                aria-label={title}
                ref={(e) => {
                  refs.current[k] = e;
                }}
                dir={(explain && k === "steps") || i === 8 ? "auto" : "ltr"}
                value={val}
                rows={k === "steps" ? 3 : 1}
                placeholder={k === "steps" ? "اكتب هنا…" : "…"}
                onFocus={() => set(k)}
                onChange={(e) => write(k, e.target.value)}
              />
              {val && (
                <div className="preview" dir="auto">
                  <Value s={val} />
                </div>
              )}
            </label>
          );
        })}
        {i === 18 && <Table w={w} active={active} choose={(k) => focus(k)} />}
      </div>
      <div className="pad">
        <h3 className="row">
          <Calculator size={21} /> اللوحة الرياضية
        </h3>
        <div className="tabs">
          {["الأعداد والعمليات", g >= 7 ? "الرموز والهندسة" : "الرموز"].map(
            (t, j) => (
              <button
                key={j}
                className={tab === j ? "on" : ""}
                onClick={() => select(j)}
              >
                {t}
              </button>
            ),
          )}
        </div>
        <div className="keys" dir="ltr">
          {keys[tab].map((v) => (
            <button
              key={v}
              aria-label={v.trim()}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => insert(v.trim())}
            >
              <M s={v.trim()} />
            </button>
          ))}
        </div>
        {w[active]?.includes("□") && (
          <button
            className="w-full mt-2"
            onClick={() => {
              const v = w[active],
                start = refs.current[active]?.selectionEnd || 0,
                n = v.indexOf("□", start),
                k = n < 0 ? v.indexOf("□") : n;
              focus(active, k, k + 1);
            }}
          >
            الانتقال إلى الخانة الفارغة
          </button>
        )}
        <div className="row mt-3">
          <button onClick={() => insert("del")}>
            <Delete size={18} /> حذف
          </button>
          <button
            disabled={!history.current.length}
            onClick={() => {
              const old = history.current.pop();
              if (old) {
                change({ [old.k]: old.v });
                focus(old.k);
              }
            }}
          >
            <Undo2 size={17} /> تراجع
          </button>
        </div>
      </div>
    </div>
  );
}
