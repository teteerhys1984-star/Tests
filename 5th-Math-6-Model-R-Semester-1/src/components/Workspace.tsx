import { useRef, useState } from "react";
import { Delete, Keyboard, Undo2 } from "lucide-react";
import type { Branch } from "../data/types";
import { latin } from "../grade";
import { Interactive } from "./Figures";
import { M, toTex } from "./Math";

const KEYS = ["7", "8", "9", "/", "×", "4", "5", "6", "+", "−", "1", "2", "3", "(", ")", "0", ".", "=", "space", "del"];
const LABEL: Record<string, string> = { "/": "\\frac{a}{b}", "×": "\\times", "−": "-" };

/** لوحة الرياضيات + مساحة العمل (بنفس تخطيط اختبار المستودع) */
export function Workspace({ branch, get, set }: { branch: Branch; get: (j: number | "draft") => string; set: (j: number | "draft", v: string) => void }) {
  const fields: { j: number | "draft"; label: string; text: boolean; rows: number }[] = [
    ...(branch.fields || [])
      .map((f, j) => ({ j: j as number, label: f.label || "إجابتك", text: f.k === "text", rows: 1, kind: f.k }))
      .filter((f) => f.kind !== "fig"),
    { j: "draft", label: "مساحة للحساب وخطوات الحل", text: false, rows: 3 },
  ];
  const [active, setActive] = useState<number | "draft">(fields[0].j);
  const refs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const history = useRef<Record<string, string[]>>({});

  function change(j: number | "draft", v: string) {
    (history.current[j] ??= []).push(get(j));
    set(j, latin(v).replace(/\*/g, "×"));
  }
  function insert(t: string) {
    const el = refs.current[active];
    if (!el) return;
    const v = get(active);
    let a = el.selectionStart;
    const b = el.selectionEnd;
    if (t === "undo") {
      const old = history.current[active]?.pop();
      if (old !== undefined) set(active, old);
      return el.focus();
    }
    if (t === "del") {
      if (a === b) a = Math.max(0, a - 1);
      t = "";
    }
    if (t === "space") t = " ";
    change(active, v.slice(0, a) + t + v.slice(b));
    el.focus();
    requestAnimationFrame(() => el.setSelectionRange(a + t.length, a + t.length));
  }
  const key = (t: string) => (
    <button type="button" key={t} aria-label={t === "del" ? "حذف" : t === "space" ? "مسافة" : t} onMouseDown={(e) => e.preventDefault()} onClick={() => insert(t)}>
      {t === "del" ? <Delete size={19} /> : t === "space" ? <span className="sp">␣</span> : <M s={LABEL[t] || t} />}
    </button>
  );

  return (
    <div className="tools">
      <div className="pad">
        <div className="row">
          <Keyboard size={20} /> لوحة الرياضيات
        </div>
        <small>الأعداد والعمليات</small>
        <div className="keys">{KEYS.map(key)}</div>
        <small>المقارنة والترتيب</small>
        <div className="keys">{["<", ">", ",", "=", "°"].map(key)}</div>
        <div className="row actions">
          <button type="button" onClick={() => insert("undo")}>
            <Undo2 size={16} /> تراجع
          </button>
          <button type="button" onClick={() => change(active, "")}>
            مسح الخانة
          </button>
        </div>
      </div>
      <div className="workspace">
        {branch.choices && <p className="hint">اختر الإجابة من البطاقات، واستعمل المساحة أدناه للحساب.</p>}
        {branch.fields?.map(
          (f, j) =>
            f.fig && (
              <div key={j} className="drawbox">
                <b>{f.label}</b>
                <Interactive act={f.fig} value={get(j)} onChange={(v) => set(j, v)} />
              </div>
            ),
        )}
        {fields.map(({ j, label, text, rows }) => {
          const s = get(j);
          return (
            <label key={j} className={active === j ? "current" : ""}>
              <span>{label}</span>
              <textarea
                dir={text ? "rtl" : "ltr"}
                ref={(el) => {
                  refs.current[j] = el;
                }}
                rows={rows}
                maxLength={400}
                placeholder={rows > 1 ? "اكتب خطواتك هنا" : "اكتب إجابتك"}
                onFocus={() => setActive(j)}
                value={s}
                onChange={(e) => change(j, e.target.value)}
              />
              {!text && s && /^[\d\s/.,،<>=+×−\-()°]+$/.test(s) && (
                <div dir="ltr" className="preview">
                  {s.split("\n").map((l, n) => (
                    <div key={n}>
                      <M s={toTex(l).replace(/°/g, "^{\\circ}")} />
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
