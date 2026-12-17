import { useMemo, useRef, useState } from "react";
import type { BoardSpec, Item, Lin, Pt, ToolId } from "../lib/geo";
import { addv, allPoints, describeItem as describe, distToLin, itemsToPrims, len, linearObjects, normLabel, sub } from "../lib/geo";
import { FigureSvg, S } from "./Figure";

const TOOL_META: Record<ToolId, { name: string; help: string[] }> = {
  point: { name: "نقطة", help: ["اختاري اسم النقطة ثم انقري موضعها على الشبكة."] },
  segment: { name: "قطعة مستقيمة", help: ["انقري نقطة البداية.", "انقري نقطة النهاية."] },
  line: { name: "مستقيم", help: ["انقري نقطة أولى على المستقيم.", "انقري نقطة ثانية."] },
  ray: { name: "نصف مستقيم", help: ["انقري بداية نصف المستقيم.", "انقري نقطة يمر بها."] },
  parallel: { name: "خط موازٍ", help: ["انقري النقطة التي سيمر بها الخط الموازي.", "انقري المستقيم أو القطعة المرجعية."] },
  perp: { name: "خط عمودي", help: ["انقري النقطة التي سيمر بها العمود.", "انقري المستقيم أو القطعة المرجعية."] },
  tick: { name: "علامة تساوي الأطوال", help: ["انقري قطعة لإضافة علامة (كرري النقر لتغيير عدد العلامات)."] },
  arcmark: { name: "علامة تساوي الزوايا", help: ["انقري نقطة على الضلع الأول.", "انقري رأس الزاوية.", "انقري نقطة على الضلع الثاني."] },
  center: { name: "مركز التناظر", help: ["انقري النقطة التي تحددينها مركز تناظر."] },
  measLen: { name: "قياس طول", help: ["انقري أول طرف للقطعة.", "انقري الطرف الثاني ثم اكتبي القياس."] },
  measAng: { name: "قياس زاوية", help: ["انقري نقطة على الضلع الأول.", "انقري رأس الزاوية.", "انقري نقطة على الضلع الثاني ثم اكتبي القياس."] },
  triangle: { name: "مثلث", help: ["انقري الرأس الأول.", "انقري الرأس الثاني.", "انقري الرأس الثالث."] },
  parallelogram: { name: "متوازي أضلاع", help: ["انقري الرأس الأول.", "انقري الرأس الثاني.", "انقري الرأس الثالث (يكتمل الرأس الرابع تلقائيًا)."] },
  polygon: { name: "مضلع", help: ["انقري الرؤوس بالترتيب، وللإغلاق انقري الرأس الأول مجددًا."] },
};

function Icon({ id }: { id: ToolId }) {
  const c = "currentColor";
  const p = { fill: "none", stroke: c, strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
      {id === "point" && <circle cx="12" cy="12" r="3.5" fill={c} />}
      {id === "segment" && (<><path d="M5 18 L19 6" {...p} /><circle cx="5" cy="18" r="2" fill={c} /><circle cx="19" cy="6" r="2" fill={c} /></>)}
      {id === "line" && <path d="M3 19 L21 5" {...p} />}
      {id === "ray" && (<><circle cx="5" cy="18" r="2" fill={c} /><path d="M5 18 L21 5" {...p} /></>)}
      {id === "parallel" && <path d="M4 9 L20 5 M4 19 L20 15" {...p} />}
      {id === "perp" && <path d="M3 18 H21 M12 18 V4 M12 14 H16 V18" {...p} />}
      {id === "tick" && <path d="M4 14 H20 M10 9 L10 19 M14 9 L14 19" {...p} />}
      {id === "arcmark" && <path d="M4 19 L20 19 M4 19 L16 6 M10 19 A6 6 0 0 0 8.6 15" {...p} />}
      {id === "center" && (<><circle cx="12" cy="12" r="8" {...p} /><path d="M8 8 L16 16 M16 8 L8 16" {...p} /></>)}
      {id === "measLen" && <path d="M3 12 H21 M3 8 V16 M21 8 V16" {...p} />}
      {id === "measAng" && <path d="M4 19 H20 M4 19 L14 6 M10 19 A6 6 0 0 0 8 15" {...p} />}
      {id === "triangle" && <path d="M12 4 L21 19 H3 Z" {...p} />}
      {id === "parallelogram" && <path d="M7 6 H21 L17 18 H3 Z" {...p} />}
      {id === "polygon" && <path d="M5 8 L13 4 L20 11 L16 19 L6 17 Z" {...p} />}
    </svg>
  );
}

export function Board({ spec, items, onChange }: { spec: BoardSpec; items: Item[]; onChange: (v: Item[]) => void }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [tool, setTool] = useState<ToolId>(spec.tools[0]);
  const [pending, setPending] = useState<Pt[]>([]);
  const [hover, setHover] = useState<Pt | null>(null);
  const [label, setLabel] = useState<string>(spec.labels?.[0] ?? "");
  const [arcN, setArcN] = useState(1);
  const [hint, setHint] = useState<string>("");
  const [draft, setDraft] = useState<{ a: Pt; b: Pt; c?: Pt } | null>(null);
  const [measText, setMeasText] = useState("");
  const step = spec.snap ?? 1;
  const { x0, y0, x1, y1 } = spec.view;

  const pts = useMemo(() => allPoints(spec.prims, items), [spec.prims, items]);
  const lins = useMemo(() => linearObjects(spec.prims, items), [spec.prims, items]);

  const toWorld = (e: { clientX: number; clientY: number }): Pt => {
    const svg = svgRef.current!;
    const r = svg.getBoundingClientRect();
    const sx = ((e.clientX - r.left) / r.width) * ((x1 - x0) * S);
    const sy = ((e.clientY - r.top) / r.height) * ((y1 - y0) * S);
    return [x0 + sx / S, y1 - sy / S];
  };
  const snap = (w: Pt): Pt => {
    let best: Pt | null = null;
    let bd = 0.42;
    for (const p of pts) {
      const d = len(sub(w, p));
      if (d < bd) {
        bd = d;
        best = p;
      }
    }
    if (best) return best;
    const r = (v: number) => +(Math.round(v / step) * step).toFixed(4);
    const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
    return [clamp(r(w[0]), x0 + 0.2, x1 - 0.2), clamp(r(w[1]), y0 + 0.2, y1 - 0.2)];
  };
  const nearestLin = (w: Pt, kinds?: Lin["kind"][]): Lin | null => {
    let best: Lin | null = null;
    let bd = 0.5;
    for (const l of lins) {
      if (kinds && !kinds.includes(l.kind)) continue;
      const d = distToLin(w, l);
      if (d < bd) {
        bd = d;
        best = l;
      }
    }
    return best;
  };

  const add = (it: Item) => onChange([...items, it]);
  const reset = () => {
    setPending([]);
    setHint("");
  };
  const pickTool = (t: ToolId) => {
    setTool(t);
    reset();
    setDraft(null);
  };

  const onClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (draft) return;
    const w = toWorld(e);
    const sp = snap(w);
    setHint("");
    switch (tool) {
      case "point": {
        if (!label) return setHint("اختاري اسمًا للنقطة أولًا.");
        const rest = items.filter((i) => !(i.k === "pt" && Math.abs(i.p[0] - sp[0]) < 0.05 && Math.abs(i.p[1] - sp[1]) < 0.05));
        onChange([...rest, { k: "pt", p: sp, label }]);
        const used = new Set([...rest.filter((i) => i.k === "pt").map((i) => (i as { label: string }).label), label].map(normLabel));
        const next = (spec.labels ?? []).find((l) => !used.has(normLabel(l)));
        if (next) setLabel(next);
        return;
      }
      case "segment":
      case "line":
      case "ray": {
        if (pending.length === 0) return setPending([sp]);
        if (len(sub(sp, pending[0])) < 0.05) return setHint("اختاري نقطة مختلفة.");
        add({ k: tool === "segment" ? "seg" : tool, a: pending[0], b: sp });
        return reset();
      }
      case "parallel":
      case "perp": {
        if (pending.length === 0) return setPending([sp]);
        const l = nearestLin(w);
        if (!l) return setHint("انقري بالقرب من مستقيم أو قطعة لاختياره مرجعًا.");
        const d = sub(l.b, l.a);
        const dir: Pt = tool === "parallel" ? d : [-d[1], d[0]];
        add({ k: "line", a: pending[0], b: addv(pending[0], dir), via: tool === "parallel" ? "par" : "perp" });
        return reset();
      }
      case "tick": {
        const l = nearestLin(w, ["seg"]);
        if (!l) return setHint("انقري بالقرب من قطعة مستقيمة.");
        const same = (i: Item) => i.k === "tick" && ((len(sub(i.a, l.a)) < 0.05 && len(sub(i.b, l.b)) < 0.05) || (len(sub(i.a, l.b)) < 0.05 && len(sub(i.b, l.a)) < 0.05));
        const ex = items.find(same);
        const rest = items.filter((i) => !same(i));
        const n = ex && ex.k === "tick" ? ex.n + 1 : 1;
        onChange(n > 3 ? rest : [...rest, { k: "tick", a: l.a, b: l.b, n }]);
        return;
      }
      case "arcmark": {
        const np = [...pending, sp];
        if (np.length < 3) return setPending(np);
        add({ k: "arcm", c: np[1], p1: np[0], p2: np[2], n: arcN });
        return reset();
      }
      case "center": {
        onChange([...items.filter((i) => i.k !== "center"), { k: "center", p: sp }]);
        return;
      }
      case "measLen": {
        const np = [...pending, sp];
        if (np.length < 2) return setPending(np);
        setDraft({ a: np[0], b: np[1] });
        setMeasText("");
        return reset();
      }
      case "measAng": {
        const np = [...pending, sp];
        if (np.length < 3) return setPending(np);
        setDraft({ a: np[0], c: np[1], b: np[2] });
        setMeasText("");
        return reset();
      }
      case "triangle": {
        const np = [...pending, sp];
        if (np.length < 3) return setPending(np);
        add({ k: "poly", pts: np });
        return reset();
      }
      case "parallelogram": {
        const np = [...pending, sp];
        if (np.length < 3) return setPending(np);
        const d: Pt = [np[0][0] + np[2][0] - np[1][0], np[0][1] + np[2][1] - np[1][1]];
        add({ k: "poly", pts: [np[0], np[1], np[2], d] });
        return reset();
      }
      case "polygon": {
        if (pending.length >= 3 && len(sub(sp, pending[0])) < 0.05) {
          add({ k: "poly", pts: pending });
          return reset();
        }
        return setPending([...pending, sp]);
      }
    }
  };

  const confirmMeas = () => {
    if (!draft || !measText.trim()) return;
    add({ k: "meas", a: draft.a, b: draft.b, c: draft.c, text: measText.trim() });
    setDraft(null);
    setMeasText("");
  };

  const helpList = TOOL_META[tool].help;
  const helpText = tool === "polygon" ? helpList[0] : helpList[Math.min(pending.length, helpList.length - 1)];
  const usedLabels = new Set(items.filter((i) => i.k === "pt").map((i) => normLabel((i as { label: string }).label)));
  const extra = itemsToPrims(items);

  return (
    <div className="board" dir="rtl">
      <div className="board-tools" role="toolbar" aria-label="أدوات الرسم">
        {spec.tools.map((t) => (
          <button key={t} type="button" className={`tool-btn ${tool === t ? "on" : ""}`} onClick={() => pickTool(t)} aria-pressed={tool === t}>
            <Icon id={t} />
            <span>{TOOL_META[t].name}</span>
          </button>
        ))}
      </div>
      {tool === "point" && spec.labels && (
        <div className="label-row" role="group" aria-label="اسم النقطة">
          <span className="text-xs text-ink-soft">اسم النقطة:</span>
          {spec.labels.map((l) => (
            <button key={l} type="button" className={`chip fig-lab ${normLabel(l) === normLabel(label) ? "on" : ""} ${usedLabels.has(normLabel(l)) ? "used" : ""}`} onClick={() => setLabel(l)}>
              {l}
            </button>
          ))}
        </div>
      )}
      {tool === "arcmark" && (
        <div className="label-row">
          <span className="text-xs text-ink-soft">عدد الأقواس:</span>
          {[1, 2, 3].map((n) => (
            <button key={n} type="button" className={`chip ${arcN === n ? "on" : ""}`} onClick={() => setArcN(n)}>{n}</button>
          ))}
        </div>
      )}
      <div className="board-help" aria-live="polite">
        <span>{hint || helpText}</span>
        {pending.length > 0 && (
          <button type="button" className="link-btn" onClick={reset}>إلغاء التحديد</button>
        )}
      </div>
      <FigureSvg
        spec={spec}
        extra={extra}
        pending={pending}
        hover={hover}
        svgRef={svgRef}
        onClick={onClick}
        onMove={(e) => e.pointerType === "mouse" && setHover(snap(toWorld(e)))}
        onLeave={() => setHover(null)}
        cursor="crosshair"
        label="لوحة الرسم التفاعلية"
      />
      {draft && (
        <div className="meas-box">
          <label className="text-sm">اكتبي القياس:</label>
          <input dir="ltr" value={measText} onChange={(e) => setMeasText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && confirmMeas()} placeholder={draft.c ? "مثال: 50°" : "مثال: 5 cm"} className="field w-32" autoFocus />
          <button type="button" className="btn-sm" onClick={confirmMeas}>إضافة</button>
          <button type="button" className="link-btn" onClick={() => setDraft(null)}>إلغاء</button>
        </div>
      )}
      <div className="board-actions">
        <button type="button" className="btn-ghost" disabled={!items.length} onClick={() => onChange(items.slice(0, -1))}>↩ تراجع</button>
        <button type="button" className="btn-ghost" disabled={!items.length} onClick={() => { onChange([]); reset(); }}>مسح كل ما أضفته</button>
      </div>
      {items.length > 0 && (
        <ul className="added-list" aria-label="العناصر التي أضفتها">
          {items.map((it, i) => (
            <li key={i}>
              <span dir="rtl">{describe(it)}</span>
              <button type="button" aria-label="حذف العنصر" className="x-btn" onClick={() => onChange(items.filter((_, j) => j !== i))}>×</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
