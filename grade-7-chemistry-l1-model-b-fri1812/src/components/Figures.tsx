import type { FigureSpec } from "../data/exam";
import { RichText } from "./RichText";

function PlusMark() {
  return <><path d="M-4 0h8M0-4v8" stroke="white" strokeWidth="2" strokeLinecap="round" /></>;
}
function MinusMark() {
  return <path d="M-4 0h8" stroke="white" strokeWidth="2" strokeLinecap="round" />;
}

function AtomFigure({ protons, neutrons, electrons }: { protons: number; neutrons: number; electrons: number }) {
  const positions = [
    [0, 0], [-19, 0], [19, 0], [0, -19], [0, 19], [-19, -19], [19, 19],
    [-19, 19], [19, -19], [-34, -12], [34, 12], [0, 36],
  ];
  const nucleons = [
    ...Array.from({ length: protons }, () => "proton" as const),
    ...Array.from({ length: neutrons }, () => "neutron" as const),
  ];
  return (
    <figure className="question-figure">
      <svg className="mx-auto block h-auto w-full max-w-[390px]" viewBox="0 0 320 230" role="img" aria-label={`نموذج ذري متعادل: ${protons} بروتونات و${neutrons} نيوترونات داخل النواة و${electrons} إلكترونات حولها`}>
        <defs>
          <radialGradient id="nucleus-bg" cx="40%" cy="35%">
            <stop offset="0" stopColor="#fff7ed" />
            <stop offset="1" stopColor="#ede9fe" />
          </radialGradient>
        </defs>
        <circle cx="160" cy="105" r="91" fill="none" stroke="#a5b4fc" strokeWidth="1.5" strokeDasharray="5 7" />
        <circle cx="160" cy="105" r="49" fill="url(#nucleus-bg)" stroke="#c4b5fd" strokeWidth="1.5" />
        {nucleons.map((kind, index) => {
          const [dx, dy] = positions[index];
          return (
            <g key={`${kind}-${index}`} transform={`translate(${160 + dx} ${105 + dy})`}>
              <circle r="10" fill={kind === "proton" ? "#f97362" : "#a78bfa"} stroke="white" strokeWidth="1.5" />
              {kind === "proton" ? <PlusMark /> : <circle r="2" fill="white" opacity=".9" />}
            </g>
          );
        })}
        {Array.from({ length: electrons }, (_, index) => {
          const angle = -Math.PI / 2 + (index * Math.PI * 2) / electrons;
          const x = 160 + Math.cos(angle) * 91;
          const y = 105 + Math.sin(angle) * 91;
          return (
            <g key={`electron-${index}`} transform={`translate(${x} ${y})`}>
              <circle r="10" fill="#2563eb" stroke="white" strokeWidth="2" />
              <MinusMark />
            </g>
          );
        })}
        <path d="M205 62L238 37h34" fill="none" stroke="#64748b" strokeWidth="1.3" />
        <text x="270" y="40" textAnchor="middle" fill="#334155" fontSize="13" fontWeight="700">النواة</text>
      </svg>
      <div className="mt-1 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-bold text-slate-600">
        <span className="inline-flex items-center gap-2"><i className="h-3 w-3 rounded-full bg-[#f97362]" />بروتون موجب</span>
        <span className="inline-flex items-center gap-2"><i className="h-3 w-3 rounded-full bg-[#a78bfa]" />نيوترون متعادل</span>
        <span className="inline-flex items-center gap-2"><i className="h-3 w-3 rounded-full bg-[#2563eb]" />إلكترون سالب</span>
      </div>
      <figcaption>نموذج تخطيطي مبسّط؛ الأحجام والمسافات غير حقيقية.</figcaption>
    </figure>
  );
}

function ScaleFigure() {
  return (
    <figure className="question-figure">
      <svg className="mx-auto block h-auto w-full max-w-[560px]" viewBox="0 0 560 205" role="img" aria-label="رسم تخطيطي غير مقياس لنواة صغيرة في مركز دائرة تمثل الذرّة">
        <circle cx="225" cy="92" r="72" fill="#eef2ff" stroke="#818cf8" strokeWidth="2" />
        <circle cx="225" cy="92" r="5" fill="#f97362" stroke="white" strokeWidth="2" />
        <path d="M225 92h72" stroke="#4f46e5" strokeWidth="1.5" />
        <path d="M225 92L306 37h72" fill="none" stroke="#64748b" strokeWidth="1.3" />
        <circle cx="225" cy="92" r="13" fill="none" stroke="#f97362" strokeWidth="1" strokeDasharray="2 3" />
        <text x="380" y="34" textAnchor="middle" fill="#334155" fontSize="14" fontWeight="700">النواة في المركز</text>
        <text x="275" y="83" textAnchor="middle" fill="#4338ca" fontSize="13" fontWeight="700">نصف قطر الذرّة</text>
        <path d="M225 22v-10M153 92h-10M297 92h10M225 162v10" stroke="#818cf8" strokeWidth="2" strokeLinecap="round" />
        <path d="M72 62c25-25 60-25 85 0M72 122c25 25 60 25 85 0" fill="none" stroke="#c7d2fe" strokeWidth="2" strokeLinecap="round" />
        <text x="114" y="99" textAnchor="middle" fill="#64748b" fontSize="13" fontWeight="700">رسم توضيحي</text>
      </svg>
      <figcaption>رسم تخطيطي غير مقياس؛ الأحجام المرسومة ليست قياسات حقيقية ولا تمثل النسبة عددياً.</figcaption>
    </figure>
  );
}

function Apple({ x, y, scale = 1, clipped = false }: { x: number; y: number; scale?: number; clipped?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d={clipped ? "M0-20C-20-29-36-9-29 14C-23 34-8 37 0 27Z" : "M0-18C-22-32-42-8-32 18C-24 41-8 42 0 31C8 42 24 41 32 18C42-8 22-32 0-18Z"} fill="#fb7185" stroke="#e11d48" strokeWidth="2" />
      <path d="M0-19C0-30 5-36 10-40" fill="none" stroke="#71543d" strokeWidth="4" strokeLinecap="round" />
      <path d="M7-34C20-39 27-34 27-27C17-25 10-27 7-34Z" fill="#34d399" />
      {!clipped && <path d="M0-17V29" stroke="#fff1f2" strokeWidth="1.5" strokeDasharray="3 4" />}
    </g>
  );
}

function AppleFigure() {
  return (
    <figure className="question-figure">
      <svg className="mx-auto block h-auto w-full max-w-[560px]" viewBox="0 0 560 190" role="img" aria-label="مراحل تخطيطية لتقطيع قطعة تفاح إلى قطعتين ثم أربع قطع">
        <path d="M178 90h42M348 90h42" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 6" />
        <path d="M213 84l8 6-8 6M383 84l8 6-8 6" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <Apple x={90} y={83} scale={0.85} />
        <Apple x={250} y={83} scale={0.72} clipped />
        <g transform="translate(286 0) scale(-1 1)"><Apple x={0} y={83} scale={0.72} clipped /></g>
        {[0, 1, 2, 3].map((index) => <Apple key={index} x={425 + (index % 2) * 50} y={60 + Math.floor(index / 2) * 58} scale={0.38} clipped />)}
        <text x="90" y="162" textAnchor="middle" fill="#475569" fontSize="14" fontWeight="700">قطعة</text>
        <text x="270" y="162" textAnchor="middle" fill="#475569" fontSize="14" fontWeight="700">قطعتان</text>
        <text x="450" y="162" textAnchor="middle" fill="#475569" fontSize="14" fontWeight="700">أربع قطع</text>
      </svg>
      <figcaption>مخطط تعليمي لمراحل النشاط؛ لا يمثل الوصول إلى ذرّات.</figcaption>
    </figure>
  );
}

function DataFigure({ columns, rows }: { columns: string[]; rows: string[][] }) {
  return (
    <figure className="question-figure overflow-hidden p-0">
      <div className="overflow-x-auto" dir="rtl">
        <table className="data-table">
          <thead><tr>{columns.map((column, index) => <th key={index} scope="col"><RichText>{column}</RichText></th>)}</tr></thead>
          <tbody>{rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}><RichText>{cell}</RichText></td>)}</tr>)}</tbody>
        </table>
      </div>
    </figure>
  );
}

export function QuestionFigure({ spec }: { spec: FigureSpec }) {
  if (spec.kind === "atom") return <AtomFigure {...spec} />;
  if (spec.kind === "scale") return <ScaleFigure />;
  if (spec.kind === "apple") return <AppleFigure />;
  return <DataFigure columns={spec.columns} rows={spec.rows} />;
}
