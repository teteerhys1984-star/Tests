import type { ReactNode } from "react";
import type { BlankSpec, ChoiceOpt } from "../lib/types";
import { toTex } from "../lib/mathEval";
import { FigureSvg } from "./Figure";
import { Rich, Tex } from "./Tex";

function Blank({ id, spec, value, onChange }: { id: string; spec: BlankSpec; value: string; onChange: (v: string) => void }) {
  if (spec.type === "select") {
    return (
      <select className="field blank-sel" value={value} onChange={(e) => onChange(e.target.value)} aria-label={`فراغ ${id}`}>
        <option value="">اختاري…</option>
        {spec.options!.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label.replace(/\$/g, "")}
          </option>
        ))}
      </select>
    );
  }
  const tex = spec.type === "math" && /[/^]/.test(value) ? toTex(value) : "";
  return (
    <span className="blank-wrap" style={(spec.w ?? 0) >= 16 ? { display: "flex", width: "100%" } : undefined}>
      <input
        dir={spec.type === "math" ? "ltr" : "rtl"}
        className={`field blank ${spec.type === "math" ? "math-input" : ""}`}
        style={{ width: (spec.w ?? 0) >= 16 ? "100%" : `${spec.w ?? (spec.type === "math" ? 7 : 11)}rem`, maxWidth: "100%" }}
        value={value}
        placeholder={spec.ph ?? "……"}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
        spellCheck={false}
        aria-label={`فراغ ${id}`}
      />
      {tex && (
        <span className="blank-prev">
          <Tex tex={tex} />
        </span>
      )}
    </span>
  );
}

export function BlanksForm({ lines, blanks, value, onChange }: { lines: string[]; blanks: Record<string, BlankSpec>; value: Record<string, string>; onChange: (v: Record<string, string>) => void }) {
  return (
    <div className="blanks">
      {lines.map((ln, i) => (
        <div key={i} className="blank-line" dir={/[\u0600-\u06FF]/.test(ln.replace(/\$[^$]*\$/g, "")) ? "rtl" : "ltr"}>
          {(() => {
            const segs = ln.split(/(\{\{[a-z0-9_]+\}\})/gi);
            const nodes: ReactNode[] = [];
            for (let j = 0; j < segs.length; j++) {
              const seg = segs[j];
              const m = seg.match(/^\{\{([a-z0-9_]+)\}\}$/i);
              if (m) {
                const id = m[1];
                nodes.push(
                  <Blank key={j} id={id} spec={blanks[id]} value={value[id] ?? ""} onChange={(v) => onChange({ ...value, [id]: v })} />,
                );
                continue;
              }
              // إذا كان الفراغ التالي مباشرة بعد معادلة (نهاية النص $...$) نجمعهما في جزء LTR واحد:
              // حتى تُقرأ المعادلة "OA=" ثم الفراغ من اليسار لليمين،
              // لا أن تبقى المعادلة على يمين الفراغ بترتيب RTL.
              const nextSeg = segs[j + 1] ?? "";
              const nextIsBlank = /^\{\{[a-z0-9_]+\}\}$/i.test(nextSeg);
              const tail = nextIsBlank ? seg.match(/^(.*?)(\$[^$]+\$\s*)$/s) : null;
              if (tail) {
                const [, head, mathPart] = tail;
                if (head) nodes.push(<Rich key={`h${j}`} text={head} />);
                const id = (nextSeg.match(/^\{\{([a-z0-9_]+)\}\}$/i) as RegExpMatchArray)[1];
                nodes.push(
                  <span key={`g${j}`} dir="ltr">
                    <Rich text={mathPart} />
                    <Blank id={id} spec={blanks[id]} value={value[id] ?? ""} onChange={(v) => onChange({ ...value, [id]: v })} />
                  </span>,
                );
                j++; // استهلاك مقطع الفراغ
                continue;
              }
              nodes.push(<Rich key={j} text={seg} />);
            }
            return nodes;
          })()}
        </div>
      ))}
    </div>
  );
}

export function ChoiceList({ options, value, onChange, disabled }: { options: ChoiceOpt[]; value: string; onChange: (v: string) => void; disabled?: boolean }) {
  return (
    <div className="choices" role="radiogroup">
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={value === o.id} disabled={disabled} className={`choice ${value === o.id ? "on" : ""}`} onClick={() => onChange(o.id)}>
          <span className="radio" aria-hidden />
          <span className="flex-1 text-right">
            {o.label && <Rich text={o.label} />}
            {o.fig && <FigureSvg spec={o.fig} maxW={220} label="شكل الخيار" />}
          </span>
        </button>
      ))}
    </div>
  );
}
