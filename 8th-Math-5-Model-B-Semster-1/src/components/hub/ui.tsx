import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { Tx } from "../../lib/tx";

export function Callout({ icon = "💡", warn, s, children }: { icon?: string; warn?: boolean; s?: string; children?: ReactNode }) {
  return (
    <div className={"callout" + (warn ? " warn2" : "")}>
      <span className="ci">{icon}</span>
      <div>{s ? <Tx s={s} /> : children}</div>
    </div>
  );
}

export function Lab({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="lab">
      <h4>{title}</h4>
      {children}
    </div>
  );
}

export function Steps({ items }: { items: string[] }) {
  return (
    <ol className="steps">
      {items.map((s, i) => (
        <li key={i}><Tx s={s} /></li>
      ))}
    </ol>
  );
}

export function Quiz({ q, opts, ans, why }: { q: string; opts: string[]; ans: number; why: string }) {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <div className="mini-quiz">
      <b>🎯 اختبر نفسك</b>
      <div style={{ marginTop: 4 }}><Tx s={q} /></div>
      <div className="opts">
        {opts.map((o, i) => (
          <button
            key={i}
            className={"btn" + (pick !== null ? (i === ans ? " good" : i === pick ? " badc" : "") : "")}
            onClick={() => setPick(i)}
          >
            <Tx s={o} />
          </button>
        ))}
      </div>
      {pick !== null && (
        <div role="status">
          {pick === ans ? "✅ أحسنت! " : "❌ حاول مجدداً — "}
          <Tx s={why} />
          <div><button className="btn sm" onClick={() => setPick(null)} style={{ marginTop: 6 }}>إعادة المحاولة</button></div>
        </div>
      )}
    </div>
  );
}

export function Num({ label, v, set, min = -20, max = 20, step = 1 }: { label: ReactNode; v: number; set: (n: number) => void; min?: number; max?: number; step?: number }) {
  return (
    <label>
      {label}
      <input
        type="number"
        value={Number.isFinite(v) ? v : 0}
        min={min}
        max={max}
        step={step}
        onChange={(e) => {
          const n = parseFloat(e.target.value);
          set(Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : 0);
        }}
      />
    </label>
  );
}

export function Range({ label, v, set, min, max, step = 1 }: { label: ReactNode; v: number; set: (n: number) => void; min: number; max: number; step?: number }) {
  return (
    <label>
      {label}
      <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(parseFloat(e.target.value))} />
      <span className="val">{Number.isInteger(v) ? v : v.toFixed(2)}</span>
    </label>
  );
}

/** Draggable SVG helper. */
export function useDrag(W: number, H: number, onMove: (id: string, x: number, y: number) => void) {
  const ref = useRef<SVGSVGElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const pt = (e: React.PointerEvent): [number, number] => {
    const svg = ref.current!;
    const p = svg.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    const q = p.matrixTransform(svg.getScreenCTM()!.inverse());
    return [Math.min(W - 10, Math.max(10, q.x)), Math.min(H - 10, Math.max(10, q.y))];
  };
  return {
    ref,
    active,
    svgProps: {
      onPointerMove: (e: React.PointerEvent) => {
        if (active) {
          const [x, y] = pt(e);
          onMove(active, x, y);
        }
      },
      onPointerUp: () => setActive(null),
      onPointerLeave: () => setActive(null),
    },
    grab: (id: string) => (e: React.PointerEvent) => {
      (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
      setActive(id);
    },
  };
}

export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const lcm = (a: number, b: number) => Math.abs(a * b) / gcd(a, b);
