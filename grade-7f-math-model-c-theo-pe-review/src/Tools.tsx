/// <reference lib="es2022" />
import { useRef, useState } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { Calculator, Delete, Undo2, PenLine } from "lucide-react";
import { items } from "./exam";
import type { Work } from "./grade";

export function MathText({ s }: { s: string }) {
  const value = s
    .replace(/[\\${}]/g, "")
    .replaceAll("′", "'")
    .replaceAll("−", "-")
    .replaceAll("×", "\\times ")
    .replaceAll("÷", "\\div ")
    .replaceAll("°", "^{\\circ}")
    .replaceAll("∈", "\\in ")
    .replaceAll("∉", "\\notin ")
    .replaceAll("≅", "\\cong ")
    .replaceAll("∥", "\\parallel ")
    .replaceAll("⊥", "\\perp ")
    .replaceAll("∠", "\\angle ")
    .replaceAll("△", "\\triangle ");
  try {
    return (
      <bdi
        dir="ltr"
        dangerouslySetInnerHTML={{
          __html: katex.renderToString(value, { strict: "ignore", output: "html" }),
        }}
      />
    );
  } catch {
    return <bdi dir="ltr">{s.replace(/[$\\]/g, "")}</bdi>;
  }
}
// "|math|" segments are rendered with KaTeX, "§n" marks a blank.
export function Text({ s }: { s: string }) {
  return (
    <>
      {s.split("|").map((t, i) =>
        i % 2 ? (
          <MathText s={t} key={i} />
        ) : (
          t.split(/(§\d)/).map((p, k) =>
            /^§\d$/.test(p) ? (
              <span className="blank" key={k}>
                {p[1] === "0" ? "" : p[1]}
              </span>
            ) : (
              p
            ),
          )
        ),
      )}
    </>
  );
}
export function Written({ s = "" }: { s?: string }) {
  return !s ? (
    <>—</>
  ) : (
    <bdi dir="auto" style={{ whiteSpace: "pre-line" }}>
      {s.replace(/'/g, "′")}
    </bdi>
  );
}

const keys = ["A", "B", "C", "D", "I", "O", "A′", "B′", "C′", "I′", "O′", "′", "[", "]", "(", ")", "=", "∈"];

export function Editor({ i, w, set }: { i: number; w: Work; set: (w: Work) => void }) {
  const it = items[i];
  const [active, focus] = useState(0);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const history = useRef<{ a: number; v: string }[]>([]);
  const many = it.blanks.length > 1;
  function change(a: number, v: string, save = true) {
    if (save) history.current.push({ a, v: w.fields[a] || "" });
    const fields = it.blanks.map((_, k) => (k === a ? v : w.fields[k] || ""));
    set({ ...w, fields });
  }
  function put(k: string) {
    if (k === "undo") {
      const h = history.current.pop();
      if (h) {
        change(h.a, h.v, false);
        inputs.current[h.a]?.focus();
      }
      return;
    }
    const el = inputs.current[active]!;
    let p = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? p;
    if (k === "←" || k === "→") {
      el.focus();
      const next = Math.max(0, Math.min(el.value.length, p + (k === "←" ? -1 : 1)));
      el.setSelectionRange(next, next);
      return;
    }
    if (k === "del") {
      if (end === p) p = Math.max(0, p - 1);
      k = "";
    }
    change(active, el.value.slice(0, p) + k + el.value.slice(end));
    el.focus();
    const pos = p + k.length;
    requestAnimationFrame(() => el.setSelectionRange(pos, pos));
  }
  return (
    <div className={it.kb ? "editor" : "editor single"}>
      <div className="fields">
        <strong>
          <PenLine size={19} /> مساحة الحل
        </strong>
        {it.blanks.map((bl, a) => (
          <label key={a}>
            {many ? bl.label : "الإجابة (املأ الفراغ)"}
            <input
              maxLength={200}
              ref={(el) => {
                inputs.current[a] = el;
              }}
              dir="auto"
              onFocus={() => focus(a)}
              value={w.fields[a] || ""}
              onChange={(e) => change(a, e.target.value.replace(/[$\\]/g, ""))}
              placeholder="اكتب إجابتك هنا"
            />
          </label>
        ))}
      </div>
      {it.kb && (
        <div className="keyboard" onMouseDown={(e) => e.preventDefault()}>
          <strong>
            <Calculator size={19} /> اللوحة العلمية
          </strong>
          <div className="keys" dir="ltr">
            {keys.map((k) => (
              <button aria-label={k} key={k} onClick={() => put(k)}>
                <MathText s={k} />
              </button>
            ))}
          </div>
          <div className="tabs">
            <button aria-label="تحريك لليمين" onClick={() => put("→")}>
              →
            </button>
            <button onClick={() => put("undo")}>
              <Undo2 size={16} />
              تراجع
            </button>
            <button onClick={() => put("del")}>
              <Delete size={17} />
              حذف
            </button>
            <button aria-label="تحريك لليسار" onClick={() => put("←")}>
              ←
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// the table of item 25: shape | axes of symmetry | centre of symmetry
export function Grid({ i, w, set }: { i: number; w: Work; set: (w: Work) => void }) {
  const it = items[i];
  function change(a: number, v: string) {
    set({ ...w, fields: it.blanks.map((_, k) => (k === a ? v : w.fields[k] || "")) });
  }
  const cell = (a: number, label: string) => (
    <td data-label={label}>
      <input
        dir="auto"
        maxLength={120}
        aria-label={it.blanks[a].label}
        value={w.fields[a] || ""}
        onChange={(e) => change(a, e.target.value.replace(/[$\\]/g, ""))}
      />
    </td>
  );
  return (
    <div className="gridwrap">
      <table className="sheet">
        <thead>
          <tr>
            <th>الشكل</th>
            <th>محاور التناظر</th>
            <th>مركز التناظر</th>
          </tr>
        </thead>
        <tbody>
          {it.rows!.map((r, k) => (
            <tr key={k}>
              <th scope="row">{r}</th>
              {cell(2 * k, "محاور التناظر")}
              {cell(2 * k + 1, "مركز التناظر")}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PaperTable() {
  const it = items.find((t) => t.table)!;
  return (
    <table className="sheet">
      <thead>
        <tr>
          <th>الشكل</th>
          <th>محاور التناظر</th>
          <th>مركز التناظر</th>
        </tr>
      </thead>
      <tbody>
        {it.rows!.map((r, k) => (
          <tr key={k}>
            <th scope="row">{r}</th>
            <td data-label="محاور التناظر" />
            <td data-label="مركز التناظر" />
          </tr>
        ))}
      </tbody>
    </table>
  );
}
