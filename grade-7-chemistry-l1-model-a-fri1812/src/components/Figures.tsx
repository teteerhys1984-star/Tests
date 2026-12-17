import type { Fig } from "@/exam/types";
import { Rich } from "./Rich";

/* ═══════════ ألوان الجسيمات ═══════════ */
const COL = {
  p: { fill: "#ff6f61", stroke: "#d9473a" },
  n: { fill: "#aab4c8", stroke: "#7d8aa3" },
  e: { fill: "#3fb7ff", stroke: "#1b8fd6" },
};

type PType = "p" | "n" | "e";
export interface Placed {
  t: PType;
  x: number;
  y: number;
  where: "nucleus" | "outside";
}

export const PR = 9; // نصف قطر جسيم النواة
export const ER = 7; // نصف قطر الإلكترون
const CX = 150;
const CY = 150;
const ATOM_R = 128;

/** توزيع حتمي لجسيمات النواة (نمط زهرة عباد الشمس) مع توزيع متباعد لأنواعها */
export function layoutAtom(p: number, n: number, eOut: number, eIn = 0): { items: Placed[]; nucleusR: number } {
  const N = p + n + eIn;
  const d = PR * 1.6;
  const kinds: PType[] = [];
  let pc = 0;
  let nc = 0;
  const nucTotal = p + n;
  for (let k = 0; k < nucTotal; k++) {
    const wantP = Math.floor(((k + 1) * p) / nucTotal) > Math.floor((k * p) / nucTotal);
    if (wantP && pc < p) {
      kinds.push("p");
      pc++;
    } else if (nc < n) {
      kinds.push("n");
      nc++;
    } else {
      kinds.push("p");
      pc++;
    }
  }
  if (eIn > 0) {
    const at = Math.floor(kinds.length / 2);
    for (let j = 0; j < eIn; j++) kinds.splice(at + j * 2, 0, "e");
  }
  const raw: { x: number; y: number }[] = [];
  for (let k = 0; k < N; k++) {
    if (N === 1) raw.push({ x: 0, y: 0 });
    else {
      const r = d * Math.sqrt(k + 0.5);
      const a = k * 2.399963 + 0.4;
      raw.push({ x: r * Math.cos(a), y: r * Math.sin(a) });
    }
  }
  const mx = raw.reduce((s, q) => s + q.x, 0) / (N || 1);
  const my = raw.reduce((s, q) => s + q.y, 0) / (N || 1);
  const items: Placed[] = raw.map((q, k) => ({
    t: kinds[k],
    x: CX + q.x - mx,
    y: CY + q.y - my,
    where: "nucleus",
  }));
  let nucleusR = 0;
  for (const it of items) nucleusR = Math.max(nucleusR, Math.hypot(it.x - CX, it.y - CY) + PR + 5);

  // إلكترونات خارج النواة: موزّعة في الفراغ حول النواة دون مدارات
  const radii = [86, 108, 94, 112, 90, 104];
  for (let i = 0; i < eOut; i++) {
    const ang = -0.75 + (i * 2 * Math.PI) / eOut;
    const r = radii[i % radii.length];
    items.push({ t: "e", x: CX + r * Math.cos(ang), y: CY + r * Math.sin(ang), where: "outside" });
  }
  return { items, nucleusR };
}

function Particle({ it }: { it: Placed }) {
  const c = COL[it.t];
  const r = it.t === "e" ? ER : PR;
  return (
    <g data-particle={it.t} data-where={it.where}>
      <circle cx={it.x} cy={it.y} r={r} fill={c.fill} stroke={c.stroke} strokeWidth={1.4} />
      {it.t === "p" && (
        <text x={it.x} y={it.y + 4.2} textAnchor="middle" fontSize={13} fontWeight={800} fill="#fff" fontFamily="sans-serif">
          +
        </text>
      )}
      {it.t === "e" && (
        <text x={it.x} y={it.y + 4} textAnchor="middle" fontSize={12} fontWeight={800} fill="#fff" fontFamily="sans-serif">
          −
        </text>
      )}
    </g>
  );
}

function Legend() {
  const Item = ({ t, label, sign }: { t: PType; label: string; sign: string }) => (
    <span className="inline-flex items-center gap-1.5">
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="8" fill={COL[t].fill} stroke={COL[t].stroke} strokeWidth="1.4" />
        {sign && (
          <text x="10" y="14.5" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff" fontFamily="sans-serif">
            {sign}
          </text>
        )}
      </svg>
      <span>{label}</span>
    </span>
  );
  return (
    <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[13px] font-medium text-slate-600">
      <Item t="p" label="بروتون (+)" sign="+" />
      <Item t="n" label="نيوترون" sign="" />
      <Item t="e" label="إلكترون (−)" sign="−" />
    </div>
  );
}

export function AtomFigure({ p, n, eOut, eIn = 0 }: { p: number; n: number; eOut: number; eIn?: number }) {
  const { items, nucleusR } = layoutAtom(p, n, eOut, eIn);
  const nuc = items.filter((i) => i.where === "nucleus");
  const out = items.filter((i) => i.where === "outside");
  return (
    <div className="mx-auto w-full max-w-[290px]">
      <svg viewBox="0 0 300 300" role="img" aria-label="نموذج مبسّط لذرّة" className="h-auto w-full">
        <defs>
          <radialGradient id="cloud" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#7c6cff" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#3fb7ff" stopOpacity="0.16" />
          </radialGradient>
        </defs>
        <circle cx={CX} cy={CY} r={ATOM_R} fill="url(#cloud)" stroke="#9bb0d6" strokeWidth="1.5" strokeDasharray="5 5" />
        <circle cx={CX} cy={CY} r={nucleusR} fill="#fff4f2" stroke="#ff9b90" strokeWidth="1.6" data-nucleus="true" />
        {nuc.map((it, i) => (
          <Particle key={`n${i}`} it={it} />
        ))}
        {out.map((it, i) => (
          <Particle key={`o${i}`} it={it} />
        ))}
      </svg>
      <Legend />
      <p className="mt-1 text-center text-[12px] text-slate-500">رسم توضيحي مبسّط، وليس بمقياس رسم حقيقي</p>
    </div>
  );
}

/* ═══════════ رسم المقارنة بين النواة والذرّة ═══════════ */
export function ScaleFigure() {
  return (
    <div className="mx-auto w-full max-w-[380px]">
      <svg viewBox="0 0 320 220" role="img" aria-label="رسم توضيحي للنواة في مركز الذرّة" className="h-auto w-full">
        <defs>
          <radialGradient id="cloud2" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#7c6cff" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#3fb7ff" stopOpacity="0.18" />
          </radialGradient>
        </defs>
        <circle cx="110" cy="110" r="92" fill="url(#cloud2)" stroke="#9bb0d6" strokeWidth="1.6" strokeDasharray="5 5" />
        {/* خط نصف قطر الذرّة */}
        <line x1="110" y1="110" x2="202" y2="110" stroke="#5b4bff" strokeWidth="2" />
        <line x1="202" y1="102" x2="202" y2="118" stroke="#5b4bff" strokeWidth="2" />
        <circle cx="110" cy="110" r="7" fill="#ff6f61" stroke="#d9473a" strokeWidth="1.5" />
        {/* تسمية النواة */}
        <line x1="104" y1="104" x2="66" y2="58" stroke="#64748b" strokeWidth="1.3" />
        <text x="50" y="50" textAnchor="middle" fontSize="15" fontWeight="700" fill="#334155">
          النواة
        </text>
        {/* تسمية نصف قطر الذرّة */}
        <text x="262" y="106" textAnchor="middle" fontSize="14" fontWeight="700" fill="#4338ca">
          نصف قطر
        </text>
        <text x="262" y="124" textAnchor="middle" fontSize="14" fontWeight="700" fill="#4338ca">
          الذرّة
        </text>
      </svg>
      <p className="mt-1 text-center text-[12px] text-slate-500">رسم توضيحي: حجم النواة مبالغ فيه، والأحجام ليست بمقياس رسم حقيقي</p>
    </div>
  );
}

/* ═══════════ رسم تقطيع التفاحة ═══════════ */
function sector(cx: number, cy: number, r: number, a0: number, a1: number, gap: number) {
  const mid = ((a0 + a1) / 2) * (Math.PI / 180);
  const ox = cx + gap * Math.cos(mid);
  const oy = cy + gap * Math.sin(mid);
  const rad = (a: number) => (a * Math.PI) / 180;
  const x0 = ox + r * Math.cos(rad(a0));
  const y0 = oy + r * Math.sin(rad(a0));
  const x1 = ox + r * Math.cos(rad(a1));
  const y1 = oy + r * Math.sin(rad(a1));
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${ox.toFixed(2)} ${oy.toFixed(2)} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`;
}

export function AppleFigure() {
  const R = 27;
  const cy = 62;
  const panel = (cx: number, parts: number, gap: number, start = 0) => (
    <g>
      {parts === 1 && <circle cx={cx} cy={cy} r={R} fill="#ff6f61" stroke="#d9473a" strokeWidth="1.3" />}
      {parts > 1 && Array.from({ length: parts }, (_, i) => {
        const a0 = start + (i * 360) / parts;
        const a1 = start + ((i + 1) * 360) / parts;
        return (
          <path
            key={i}
            d={sector(cx, cy, R, a0, a1, gap)}
            fill={i % 2 ? "#ff8a7a" : "#ff6f61"}
            stroke="#d9473a"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        );
      })}
      {parts === 1 && (
        <>
          <path d={`M ${cx} ${cy - R} q 2 -9 8 -12`} stroke="#6b4f2a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d={`M ${cx + 4} ${cy - R - 5} q 10 -8 17 -2 q -8 8 -17 2 z`} fill="#4cc38a" stroke="#2f9a68" strokeWidth="1" />
        </>
      )}
    </g>
  );
  const arrow = (x: number) => (
    <path d={`M ${x + 6} ${cy - 8} L ${x - 4} ${cy} L ${x + 6} ${cy + 8}`} fill="none" stroke="#7c6cff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  );
  return (
    <div className="mx-auto w-full max-w-[420px]">
      <svg viewBox="0 0 380 120" role="img" aria-label="تقطيع قطعة تفاح إلى قطع أصغر فأصغر" className="h-auto w-full">
        <rect x="6" y="104" width="368" height="9" rx="4.5" fill="#d8b98a" />
        {panel(335, 1, 0)}
        {arrow(285)}
        {panel(235, 2, 4, 90)}
        {arrow(185)}
        {panel(135, 4, 4, 0)}
        {arrow(85)}
        {panel(35, 8, 3.5, 0)}
      </svg>
    </div>
  );
}

/* ═══════════ جدول / بطاقة / فقاعات ═══════════ */
function TableFig({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full min-w-[420px] border-collapse text-center text-[14px]">
        <thead>
          <tr className="bg-indigo-50 text-indigo-900">
            {head.map((h, i) => (
              <th key={i} className="border-b border-indigo-100 px-2 py-2 font-bold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-slate-100 last:border-0">
              {r.map((c, j) => (
                <td key={j} className={"px-2 py-2.5 " + (j === 0 ? "font-bold text-indigo-700" : "text-slate-800")}>
                  <Rich text={c} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CardFig({ rows }: { rows: [string, string][] }) {
  return (
    <div className="mx-auto w-full max-w-[320px] rounded-2xl border border-indigo-200 bg-white p-3">
      <div className="mb-2 flex items-center gap-2 text-[13px] font-bold text-indigo-700">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <path d="M7 9h10M7 13h6" />
        </svg>
        بطاقة بيانات
      </div>
      <dl className="divide-y divide-slate-100 text-[14px]">
        {rows.map(([k, v], i) => (
          <div key={i} className="flex items-center justify-between py-1.5">
            <dt className="text-slate-600">{k}</dt>
            <dd className="font-bold text-slate-900">
              <Rich text={v} />
            </dd>
          </div>
        ))}
        <div className="flex items-center justify-between py-1.5">
          <dt className="text-slate-600">الذرّة</dt>
          <dd className="font-bold text-slate-900">متعادلة كهربائياً</dd>
        </div>
      </dl>
    </div>
  );
}

const AVATAR = ["#7c6cff", "#ff6f61", "#16b3a5"];
function BubblesFig({ items }: { items: { who: string; say: string }[] }) {
  return (
    <div className="space-y-2.5">
      {items.map((it, i) => (
        <div key={i} className="flex items-start gap-2.5">
          <div
            className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[14px] font-bold text-white"
            style={{ background: AVATAR[i % 3] }}
            aria-hidden="true"
          >
            {it.who.slice(0, 1)}
          </div>
          <div className="rounded-2xl rounded-tr-sm border border-slate-200 bg-white px-3 py-2 text-[15px] leading-7">
            <span className="font-bold text-slate-900">{it.who}: </span>
            <Rich text={"«" + it.say + "»"} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Figure({ fig }: { fig: Fig }) {
  switch (fig.kind) {
    case "apple":
      return <AppleFigure />;
    case "atom":
      return <AtomFigure p={fig.p} n={fig.n} eOut={fig.eOut} eIn={fig.eIn} />;
    case "scale":
      return <ScaleFigure />;
    case "table":
      return <TableFig head={fig.head} rows={fig.rows} />;
    case "card":
      return <CardFig rows={fig.rows} />;
    case "bubbles":
      return <BubblesFig items={fig.items} />;
  }
}
