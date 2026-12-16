import { useMemo } from "react";
import katex from "katex";
import type { DiagramSpec } from "../types";

export function Tex({ tex, block = false }: { tex: string; block?: boolean }) {
  const html = useMemo(
    () => katex.renderToString(tex, { throwOnError: false, displayMode: block, strict: "warn" }),
    [tex, block],
  );
  const Tag = block ? "div" : "span";
  return (
    <Tag
      className={block ? "tex-block" : "tex-inline"}
      dir="ltr"
      aria-label={tex}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function RichText({ text }: { text: string }) {
  const segments = text.split(/(\[\[.*?\]\])/g).filter(Boolean);
  return (
    <>
      {segments.map((segment, index) => {
        const match = segment.match(/^\[\[(.*?)\]\]$/);
        return match ? <Tex key={index} tex={match[1]} /> : <span key={index}>{segment}</span>;
      })}
    </>
  );
}

function Electron({ x, y, small = false }: { x: number; y: number; small?: boolean }) {
  return <circle cx={x} cy={y} r={small ? 3.8 : 5.4} className="diagram-electron" />;
}

function ShellElectrons({ cx, cy, radius, count, phase = 0, small = false }: {
  cx: number;
  cy: number;
  radius: number;
  count: number;
  phase?: number;
  small?: boolean;
}) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => {
        const angle = -Math.PI / 2 + phase + (index * Math.PI * 2) / count;
        return <Electron key={index} x={cx + radius * Math.cos(angle)} y={cy + radius * Math.sin(angle)} small={small} />;
      })}
    </>
  );
}

function MiniAtom({ cx, cy, symbol, shells }: { cx: number; cy: number; symbol: string; shells: number[] }) {
  const radii = shells.length === 3 ? [24, 45, 67] : [25, 50];
  return (
    <g>
      {shells.map((count, index) => (
        <g key={index}>
          <circle cx={cx} cy={cy} r={radii[index]} className="diagram-shell-line" />
          <ShellElectrons cx={cx} cy={cy} radius={radii[index]} count={count} phase={index * 0.19} small />
        </g>
      ))}
      <circle cx={cx} cy={cy} r="16" className="diagram-nucleus" />
      <text x={cx} y={cy + 5} textAnchor="middle" className="diagram-atom-label">{symbol}</text>
    </g>
  );
}

function BohrDiagram({ shells, label }: { shells: number[]; label: string }) {
  const cx = 210;
  const cy = 210;
  const radii = [68, 116, 164, 202];
  return (
    <svg viewBox="0 0 420 420" role="img" aria-label={label} className="diagram-svg diagram-svg--atom">
      {shells.map((count, index) => (
        <g key={index}>
          <circle cx={cx} cy={cy} r={radii[index]} className="diagram-shell-line" />
          <ShellElectrons cx={cx} cy={cy} radius={radii[index]} count={count} phase={index * 0.16} />
        </g>
      ))}
      <circle cx={cx} cy={cy} r="33" className="diagram-nucleus" />
      <text x={cx} y={cy + 5} textAnchor="middle" className="diagram-nucleus-label">النواة</text>
    </svg>
  );
}

function TransferXY({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 680 360" role="img" aria-label={label} className="diagram-svg diagram-svg--wide">
      <defs>
        <marker id="transfer-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" className="diagram-arrow-head" />
        </marker>
      </defs>
      <MiniAtom cx={112} cy={180} symbol="X" shells={[2, 8, 2]} />
      <MiniAtom cx={548} cy={180} symbol="Y" shells={[2, 8, 7]} />
      <path d="M184 154 C286 92 384 98 460 143" className="diagram-transfer-line" markerEnd="url(#transfer-arrow)" />
    </svg>
  );
}

function N2Lewis({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 560 220" role="img" aria-label={label} className="diagram-svg diagram-svg--wide">
      <text x="190" y="124" textAnchor="middle" className="diagram-lewis-symbol">N</text>
      <text x="370" y="124" textAnchor="middle" className="diagram-lewis-symbol">N</text>
      {[92, 110, 128].map((y) => <line key={y} x1="232" y1={y} x2="328" y2={y} className="diagram-bond-line" />)}
      <Electron x={142} y={99} /><Electron x={142} y={121} />
      <Electron x={418} y={99} /><Electron x={418} y={121} />
    </svg>
  );
}

function HclPartial({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 560 210" role="img" aria-label={label} className="diagram-svg diagram-svg--wide">
      <text x="170" y="120" textAnchor="middle" className="diagram-lewis-symbol">H</text>
      <text x="390" y="120" textAnchor="middle" className="diagram-lewis-symbol">Cl</text>
      <line x1="215" y1="105" x2="337" y2="105" className="diagram-bond-line" />
    </svg>
  );
}

function WaterLewis({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 560 230" role="img" aria-label={label} className="diagram-svg diagram-svg--wide">
      <text x="105" y="127" textAnchor="middle" className="diagram-lewis-symbol">H</text>
      <text x="280" y="127" textAnchor="middle" className="diagram-lewis-symbol">O</text>
      <text x="455" y="127" textAnchor="middle" className="diagram-lewis-symbol">H</text>
      <line x1="145" y1="111" x2="235" y2="111" className="diagram-bond-line" />
      <line x1="325" y1="111" x2="415" y2="111" className="diagram-bond-line" />
      <Electron x={268} y={48} /><Electron x={292} y={48} />
      <Electron x={268} y={180} /><Electron x={292} y={180} />
    </svg>
  );
}

export function ScientificDiagram({ spec }: { spec: DiagramSpec }) {
  return (
    <figure className="scientific-figure" dir="ltr">
      {spec.kind === "bohr" && <BohrDiagram shells={spec.shells} label={spec.label} />}
      {spec.kind === "transfer-xy" && <TransferXY label={spec.label} />}
      {spec.kind === "n2-lewis" && <N2Lewis label={spec.label} />}
      {spec.kind === "hcl-partial" && <HclPartial label={spec.label} />}
      {spec.kind === "water-lewis" && <WaterLewis label={spec.label} />}
    </figure>
  );
}
