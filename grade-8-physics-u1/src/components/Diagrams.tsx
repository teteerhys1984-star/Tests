import type { DiagramId } from '../data/questions'
import { K, Rich, katexIslandHtml } from '../lib/tex'

interface FigLabel {
  x: number
  y: number
  t: string
}

export interface DiagramDef {
  id: DiagramId
  title: string
  note: string
  vbW: number
  vbH: number
  svgInner: string
  labels: FigLabel[]
}

function arrowDefs(p: string): string {
  return (
    '<defs>' +
    `<marker id="${p}n" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#123c6d"/></marker>` +
    `<marker id="${p}t" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#0e7c86"/></marker>` +
    '</defs>'
  )
}

function dimH(x1: number, x2: number, y: number): string {
  return (
    `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#64748b" stroke-width="1.4"/>` +
    `<line x1="${x1}" y1="${y - 6}" x2="${x1}" y2="${y + 6}" stroke="#64748b" stroke-width="1.4"/>` +
    `<line x1="${x2}" y1="${y - 6}" x2="${x2}" y2="${y + 6}" stroke="#64748b" stroke-width="1.4"/>`
  )
}

const q5Grid = (() => {
  let g = ''
  for (const x of [110, 150, 190, 230, 270, 310]) {
    g += `<line x1="${x}" y1="50" x2="${x}" y2="290" stroke="#dbe4f0" stroke-width="1"/>`
  }
  for (const y of [90, 130, 170, 210, 250, 290]) {
    g += `<line x1="70" y1="${y}" x2="350" y2="${y}" stroke="#dbe4f0" stroke-width="1"/>`
  }
  return g
})()

export const DIAGRAMS: Record<DiagramId, DiagramDef> = {
  q1: {
    id: 'q1',
    title: 'قوتان متوازيتان بجهة واحدة على قضيب',
    note: 'رسم تخطيطي — تُؤخذ القيم من نص السؤال، ولا يُقاس أي طول من الرسم.',
    vbW: 560,
    vbH: 320,
    svgInner:
      arrowDefs('d1') +
      '<line x1="90" y1="210" x2="470" y2="210" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>' +
      '<line x1="140" y1="210" x2="140" y2="132" stroke="#123c6d" stroke-width="3.5" marker-end="url(#d1n)"/>' +
      '<line x1="420" y1="210" x2="420" y2="94" stroke="#123c6d" stroke-width="3.5" marker-end="url(#d1n)"/>' +
      '<circle cx="140" cy="210" r="5" fill="#0c2a4e"/><circle cx="420" cy="210" r="5" fill="#0c2a4e"/>' +
      '<line x1="140" y1="218" x2="140" y2="256" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 4"/>' +
      '<line x1="420" y1="218" x2="420" y2="256" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 4"/>' +
      dimH(140, 420, 262),
    labels: [
      { x: 150, y: 106, t: 'F_{1}=20\\,\\mathrm{N}' },
      { x: 432, y: 70, t: 'F_{2}=30\\,\\mathrm{N}' },
      { x: 126, y: 232, t: '\\mathrm{A}' },
      { x: 434, y: 232, t: '\\mathrm{B}' },
      { x: 280, y: 286, t: '50\\,\\mathrm{cm}' },
    ],
  },
  q2: {
    id: 'q2',
    title: 'قوتان متلاقيتان متعامدتان تؤثران في النقطة O',
    note: 'رسم بمقياس موحّد — الزاوية القائمة بين القوتين معلَّمة بمربع عند نقطة التأثير.',
    vbW: 560,
    vbH: 320,
    svgInner:
      arrowDefs('d2') +
      '<line x1="360" y1="270" x2="360" y2="30" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="6 5"/>' +
      '<line x1="180" y1="30" x2="360" y2="30" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="6 5"/>' +
      '<line x1="180" y1="270" x2="360" y2="270" stroke="#123c6d" stroke-width="3.5" marker-end="url(#d2n)"/>' +
      '<line x1="180" y1="270" x2="180" y2="30" stroke="#123c6d" stroke-width="3.5" marker-end="url(#d2n)"/>' +
      '<path d="M196 270 v-16 h-16" stroke="#b45309" stroke-width="1.7" fill="none"/>' +
      '<circle cx="180" cy="270" r="5" fill="#0c2a4e"/>',
    labels: [
      { x: 376, y: 246, t: 'F_{1}=6\\,\\mathrm{N}' },
      { x: 240, y: 24, t: 'F_{2}=8\\,\\mathrm{N}' },
      { x: 160, y: 290, t: '\\mathrm{O}' },
    ],
  },
  q4: {
    id: 'q4',
    title: 'قوتان متوازيتان بجهتين متعاكستين',
    note: 'رسم تخطيطي — الخط المتقطع خارج القضيب هو امتداد حامله، وليس جزءاً منه.',
    vbW: 560,
    vbH: 325,
    svgInner:
      arrowDefs('d4') +
      '<line x1="60" y1="170" x2="230" y2="170" stroke="#94a3b8" stroke-width="2" stroke-dasharray="7 6"/>' +
      '<line x1="390" y1="170" x2="500" y2="170" stroke="#94a3b8" stroke-width="2" stroke-dasharray="7 6"/>' +
      '<line x1="230" y1="170" x2="390" y2="170" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>' +
      '<line x1="230" y1="170" x2="230" y2="80" stroke="#123c6d" stroke-width="3.5" marker-end="url(#d4n)"/>' +
      '<line x1="390" y1="170" x2="390" y2="220" stroke="#123c6d" stroke-width="3.5" marker-end="url(#d4n)"/>' +
      '<circle cx="230" cy="170" r="5" fill="#0c2a4e"/><circle cx="390" cy="170" r="5" fill="#0c2a4e"/>' +
      '<line x1="230" y1="178" x2="230" y2="280" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 4"/>' +
      '<line x1="390" y1="230" x2="390" y2="280" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 4"/>' +
      dimH(230, 390, 286),
    labels: [
      { x: 246, y: 60, t: 'F_{1}=45\\,\\mathrm{N}' },
      { x: 448, y: 208, t: 'F_{2}=25\\,\\mathrm{N}' },
      { x: 212, y: 194, t: '\\mathrm{A}' },
      { x: 408, y: 194, t: '\\mathrm{B}' },
      { x: 310, y: 308, t: '40\\,\\mathrm{cm}' },
    ],
  },
  q5: {
    id: 'q5',
    title: 'تحليل قوة إلى مركبتين متعامدتين على شبكة مقياسية',
    note: 'رسم بمقياس: طول ضلع المربع الواحد يمثل ⟦10\\,\\mathrm{N}⟧. تُقرأ المركبتان من الشبكة، والسهم الكحلي هو القوة الأصلية.',
    vbW: 560,
    vbH: 340,
    svgInner:
      arrowDefs('d5') +
      q5Grid +
      '<line x1="270" y1="250" x2="270" y2="90" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="6 5"/>' +
      '<line x1="150" y1="90" x2="270" y2="90" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="6 5"/>' +
      '<line x1="150" y1="250" x2="270" y2="250" stroke="#0e7c86" stroke-width="3" marker-end="url(#d5t)"/>' +
      '<line x1="150" y1="250" x2="150" y2="90" stroke="#0e7c86" stroke-width="3" marker-end="url(#d5t)"/>' +
      '<line x1="150" y1="250" x2="270" y2="90" stroke="#123c6d" stroke-width="4" marker-end="url(#d5n)"/>' +
      '<path d="M166 250 v-16 h-16" stroke="#b45309" stroke-width="1.6" fill="none"/>' +
      '<path d="M270 106 h-16 v-16" stroke="#b45309" stroke-width="1.6" fill="none"/>' +
      '<circle cx="150" cy="250" r="5" fill="#0c2a4e"/>',
    labels: [
      { x: 286, y: 72, t: 'F' },
      { x: 290, y: 242, t: 'F_{x}' },
      { x: 114, y: 80, t: 'F_{y}' },
      { x: 130, y: 270, t: '\\mathrm{O}' },
    ],
  },
  q8: {
    id: 'q8',
    title: 'محصلة معلومة وقوة مجهولة — جهة واحدة',
    note: 'رسم تخطيطي غير مقياسي — أطوال الأسهم لا تدل على القيم، والمعطيات في النص فقط.',
    vbW: 560,
    vbH: 320,
    svgInner:
      arrowDefs('d8') +
      '<line x1="80" y1="210" x2="470" y2="210" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>' +
      '<line x1="120" y1="210" x2="120" y2="140" stroke="#123c6d" stroke-width="3.5" marker-end="url(#d8n)"/>' +
      '<line x1="240" y1="210" x2="240" y2="88" stroke="#123c6d" stroke-width="4.2" marker-end="url(#d8n)"/>' +
      '<line x1="400" y1="210" x2="400" y2="157" stroke="#0e7c86" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#d8t)"/>' +
      '<circle cx="120" cy="210" r="5" fill="#0c2a4e"/><circle cx="240" cy="210" r="5" fill="#0e7c86"/><circle cx="400" cy="210" r="5" fill="#0c2a4e"/>' +
      '<line x1="120" y1="218" x2="120" y2="256" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 4"/>' +
      '<line x1="240" y1="218" x2="240" y2="256" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 4"/>' +
      dimH(120, 240, 262),
    labels: [
      { x: 130, y: 116, t: 'F_{1}=40\\,\\mathrm{N}' },
      { x: 256, y: 64, t: 'F=70\\,\\mathrm{N}' },
      { x: 414, y: 134, t: 'F_{2}=?' },
      { x: 106, y: 232, t: '\\mathrm{A}' },
      { x: 226, y: 232, t: '\\mathrm{C}' },
      { x: 388, y: 232, t: '\\mathrm{B}' },
      { x: 180, y: 286, t: '15\\,\\mathrm{cm}' },
    ],
  },
}

export function QuestionDiagram({
  id,
  showTitle = true,
  compact = false,
}: {
  id: DiagramId
  showTitle?: boolean
  compact?: boolean
}) {
  const d = DIAGRAMS[id]
  const prefix = compact ? `${id}t` : id
  const svgInner = d.svgInner
    .split(`id="d${id.slice(1)}`)
    .join(`id="d${prefix}`)
    .split(`url(#d${id.slice(1)}`)
    .join(`url(#d${prefix}`)

  return (
    <div className={compact ? 'fig-wrap mb-3 max-w-[560px]' : 'fig-wrap'}>
      {showTitle && (
        <p className="font-bold text-[0.85rem] text-[var(--navy)] mb-1.5">{d.title}</p>
      )}
      <div className="fig-stage">
        <svg
          viewBox={`0 0 ${d.vbW} ${d.vbH}`}
          role="img"
          aria-label={d.title}
          dangerouslySetInnerHTML={{ __html: svgInner }}
        />
        {d.labels.map((l, idx) => (
          <span
            key={idx}
            className="fig-label"
            style={{
              left: `${((l.x / d.vbW) * 100).toFixed(3)}%`,
              top: `${((l.y / d.vbH) * 100).toFixed(3)}%`,
            }}
          >
            <K t={l.t} />
          </span>
        ))}
      </div>
      <p className="fig-note">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
          <path d="M12 8v5M12 16.5v.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span>
          <Rich text={d.note} />
        </span>
      </p>
    </div>
  )
}

export function diagramHtmlForPrint(id: DiagramId): string {
  const d = DIAGRAMS[id]
  const svgInner = d.svgInner
    .split(`id="d${id.slice(1)}`)
    .join(`id="dp${id}`)
    .split(`url(#d${id.slice(1)}`)
    .join(`url(#dp${id}`)
  const labelsHtml = d.labels
    .map(
      (l) =>
        `<span class="fig-label" style="left:${((l.x / d.vbW) * 100).toFixed(3)}%;top:${((l.y / d.vbH) * 100).toFixed(3)}%">${katexIslandHtml(l.t)}</span>`,
    )
    .join('')
  return `<div class="fig-stage"><svg viewBox="0 0 ${d.vbW} ${d.vbH}" role="img">${svgInner}</svg>${labelsHtml}</div>`
}

/**
 * الرسم الزخرفي في شاشة البداية:
 * تصحيح هندسي موثّق: كان الرأس المقابل لنقطة التلاقي (170,225) موضوعاً عند (410,85)
 * رغم أن الشعاعين ينتهيان عند (430,225) و(170,65) بزاوية قائمة، فصُحّح الرأس إلى (430,65)
 * ليكون الشكل مستطيلاً / متوازي أضلاع دقيقاً هندسياً.
 */
export function HeroVectorDiagram() {
  return (
    <svg
      viewBox="0 0 560 300"
      className="w-full h-auto"
      role="img"
      aria-label="رسم زخرفي لقوتين متلاقيتين متعامدتين ومحصلتهما"
    >
      <defs>
        <marker
          id="emA"
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L10 5 L0 10 z" fill="#123c6d" />
        </marker>
        <marker
          id="emT"
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L10 5 L0 10 z" fill="#0e7c86" />
        </marker>
      </defs>
      <rect x="0" y="0" width="560" height="300" fill="none" />
      <g stroke="#dde7f3" strokeWidth="1">
        <line x1="40" y1="60" x2="520" y2="60" />
        <line x1="40" y1="120" x2="520" y2="120" />
        <line x1="40" y1="180" x2="520" y2="180" />
        <line x1="40" y1="240" x2="520" y2="240" />
        <line x1="100" y1="30" x2="100" y2="270" />
        <line x1="200" y1="30" x2="200" y2="270" />
        <line x1="300" y1="30" x2="300" y2="270" />
        <line x1="400" y1="30" x2="400" y2="270" />
        <line x1="500" y1="30" x2="500" y2="270" />
      </g>
      <line
        x1="430"
        y1="225"
        x2="430"
        y2="65"
        stroke="#94a3b8"
        strokeWidth="1.6"
        strokeDasharray="6 5"
      />
      <line
        x1="170"
        y1="65"
        x2="430"
        y2="65"
        stroke="#94a3b8"
        strokeWidth="1.6"
        strokeDasharray="6 5"
      />
      <line
        x1="170"
        y1="225"
        x2="430"
        y2="225"
        stroke="#123c6d"
        strokeWidth="3"
        markerEnd="url(#emA)"
      />
      <line
        x1="170"
        y1="225"
        x2="170"
        y2="65"
        stroke="#123c6d"
        strokeWidth="3"
        markerEnd="url(#emA)"
      />
      <line
        x1="170"
        y1="225"
        x2="426"
        y2="68"
        stroke="#0e7c86"
        strokeWidth="3.4"
        markerEnd="url(#emT)"
      />
      <path d="M186 225 v-16 M170 209 h16" stroke="#b45309" strokeWidth="1.6" fill="none" />
      <circle cx="170" cy="225" r="5.5" fill="#0c2a4e" />
    </svg>
  )
}
