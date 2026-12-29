/// <reference lib="es2022" />
import { useRef, useState } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { Undo2, Delete } from "lucide-react";

/* ترميز الصيغ: @ تعني \ في LaTeX ، والكسر n/d للأعداد يتحول تلقائياً */
export function conv(s: string) {
  return s
    .replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c)))
    .replace(/@/g, "\\")
    .replace(/(\([^()]*\)|(?<![\d.\\a-z])\d+(?:\.\d+)?|(?<![\\a-z])[a-z])\/(\([^()]*\)|\d+(?:\.\d+)?|[a-z])(?![a-z\d])/gi, (_a, p, q) => {
      const t = (x: string) => (x.startsWith("(") ? x.slice(1, -1) : x);
      return `\\dfrac{${t(p)}}{${t(q)}}`;
    })
    .replace(/√\(([^()]*)\)/g, "\\sqrt{$1}")
    .replace(/¯\(([^()]*)\)/g, "\\overline{$1}")
    .replaceAll("√", "\\surd ")
    .replaceAll("−", "-")
    .replaceAll("×", "\\times ")
    .replaceAll("÷", "\\div ")
    .replaceAll("≤", "\\le ")
    .replaceAll("≥", "\\ge ")
    .replaceAll("≠", "\\ne ")
    .replaceAll("∠", "\\angle ")
    .replaceAll("∥", "\\parallel ")
    .replaceAll("⊥", "\\perp ")
    .replaceAll("△", "\\triangle ")
    .replaceAll("π", "\\pi ")
    .replace(/\s*cm(²)?/g, (_m, sq) => "\\,\\mathrm{cm}" + (sq ? "^2" : ""))
    .replaceAll("%", "\\%")
    .replaceAll("°", "^{\\circ}")
    .replace(/\^\(([^()]*)\)/g, "^{$1}")
    .replace(/\^(\d{2,})/g, "^{$1}")
    .replace(/(\d) (?=\d{3}\b)/g, "$1\\,");
}
export function MathText({ s }: { s: string }) {
  try {
    return (
      <bdi
        dir="ltr"
        className="mt"
        dangerouslySetInnerHTML={{ __html: katex.renderToString(conv(s), { strict: "ignore", output: "html", throwOnError: false }) }}
      />
    );
  } catch {
    return <bdi dir="ltr">{s}</bdi>;
  }
}
/** نص عربي مع صيغ بين |...| */
export function Text({ s }: { s: string }) {
  return <>{s.split("|").map((t, i) => (i % 2 ? <MathText s={t} key={i} /> : <span key={i}>{t}</span>))}</>;
}
export function Written({ s = "" }: { s?: string }) {
  if (!s.trim()) return <>—</>;
  return (
    <>
      {s.split("\n").map((line, k) =>
        /[\u0600-\u06ff]/.test(line) ? (
          <div key={k}>
            <bdi>{line}</bdi>
          </div>
        ) : (
          <div key={k}>
            <MathText s={line} />
          </div>
        ),
      )}
    </>
  );
}

const NUM = ["7", "8", "9", "÷", "(", ")", "4", "5", "6", "×", "+", "−", "1", "2", "3", "=", "<", ">", "0", ".", ",", "%", "/", "x"];
const GEO = ["a/b", "xⁿ", "√", "°", "∠", "∥", "⊥", "△", "≠", "≤", "≥", "π", "y", "A", "B", "C", "D", "M", "O", "[", "]", "cm", "²", "¯(AB)"];

export function Editor({
  mc,
  steps,
  final,
  set,
}: {
  mc: boolean;
  steps: string;
  final: string;
  set: (steps: string, final: string) => void;
}) {
  const [tab, setTab] = useState(0);
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLInputElement | HTMLTextAreaElement | null)[]>([]);
  const hist = useRef<[string, string][]>([]);
  const vals = [steps, final];
  const change = (k: number, v: string, save = true) => {
    if (save) hist.current.push([steps, final]);
    set(k === 0 ? v : steps, k === 1 ? v : final);
  };
  function put(k: string) {
    if (k === "undo") {
      const h = hist.current.pop();
      if (h) set(h[0], h[1]);
      return;
    }
    const el = refs.current[active];
    if (!el) return;
    let p = el.selectionStart ?? el.value.length;
    const e = el.selectionEnd ?? p;
    if (k === "del") {
      if (e === p) p = Math.max(0, p - 1);
      k = "";
    }
    const ins: Record<string, string> = { "a/b": "()/()", xⁿ: "^()", "√": "√()", "¯(AB)": "¯()" };
    const v = ins[k] ?? k;
    const cur = el.value;
    const next = cur.slice(0, p) + v + cur.slice(e);
    change(active, next);
    const pos = k && /\(\)/.test(v) ? p + v.indexOf("(") + 1 : p + v.length;
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(pos, pos);
    });
  }
  const keys = tab ? GEO : NUM;
  return (
    <div className="editor">
      <div className="fields">
        <label>
          {mc ? "مسوّدتك (اختياري)" : "خطوات الحل"}
          <textarea
            ref={(r) => {
              refs.current[0] = r;
            }}
            value={steps}
            onFocus={() => setActive(0)}
            onChange={(e) => change(0, e.target.value, false)}
            placeholder={mc ? "اكتب محاولتك هنا…" : "اكتب كل خطوة في سطر…"}
            dir="auto"
          />
        </label>
        {!mc && (
          <label>
            الإجابة النهائية
            <input
              ref={(r) => {
                refs.current[1] = r;
              }}
              value={final}
              onFocus={() => setActive(1)}
              onChange={(e) => change(1, e.target.value, false)}
              placeholder="الناتج النهائي"
              dir="auto"
            />
          </label>
        )}
        <label>
          معاينة ما كتبت
          <div className="preview question">
            {vals.some((v) => v.trim()) ? (
              <>
                <Written s={steps} />
                {!mc && final.trim() && (
                  <div className="finalp">
                    ⇒ <Written s={final} />
                  </div>
                )}
              </>
            ) : (
              <span className="muted">ستظهر هنا الصيغة الرياضية…</span>
            )}
          </div>
        </label>
      </div>
      <div className="keyboard">
        <div className="tabs">
          <button className={!tab ? "selected" : ""} onClick={() => setTab(0)}>
            أرقام وعمليات
          </button>
          <button className={tab ? "selected" : ""} onClick={() => setTab(1)}>
            هندسة وجبر
          </button>
        </div>
        <div className="keys">
          {keys.map((k) => (
            <button key={k} onClick={() => put(k)} title={k}>
              {k}
            </button>
          ))}
          <button onClick={() => put("undo")} aria-label="تراجع">
            <Undo2 size={16} />
          </button>
          <button onClick={() => put("del")} aria-label="حذف">
            <Delete size={16} />
          </button>
        </div>
        <small className="kbhint">العمليات تُكتب من اليسار إلى اليمين • الكسر: (البسط)/(المقام)</small>
      </div>
    </div>
  );
}
