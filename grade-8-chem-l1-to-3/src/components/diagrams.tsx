/* =====================================================================
   رسومات علمية دقيقة مبنية على بيانات — SVG + KaTeX
   كل رسم يُفحص برمجياً قبل عرضه (validateAtom / validateLewis)
   ===================================================================== */
import React from 'react'
import { K } from '../lib/tex'
import { ELEMENTS, validateAtom, validateLewis, type DiagramIssue } from '../data/chem'
import type { DiagramSpec } from '../data/questions'

const INK = '#0d3b42'
const TEAL = '#0e7c86'
const AMBER = '#d9822b'
const SLATE = '#5b7280'

const SHELL_NAMES = ['K', 'L', 'M', 'N']

function IssueGuard({ issues }: { issues: DiagramIssue[] }) {
  if (!issues.length) return null
  return (
    <div className="dia-issue" role="alert">
      تعذّر عرض النموذج: بيانات غير متطابقة ({issues.map((i) => i.problem).join('، ')})
    </div>
  )
}

/* ---------------- نموذج ذرة مفردة ---------------- */
export function AtomModel({
  protons,
  shells,
  nucleusLabel,
  caption,
  size = 300,
}: {
  protons: number
  shells: number[]
  nucleusLabel: string
  caption?: string
  size?: number
}) {
  const issues = validateAtom('AtomModel', protons, shells)
  if (issues.length) return <IssueGuard issues={issues} />
  const c = 160
  const radii = [64, 96, 128, 154]
  return (
    <figure className="dia" style={{ maxWidth: size }}>
      <svg viewBox="0 0 320 320" role="img" aria-label={`نموذج ذرة: ${protons} بروتوناً وتوزيع ${shells.join('-')}`}>
        <circle cx={c} cy={c} r={158} fill="rgba(14,124,134,0.04)" />
        {shells.map((n, i) => {
          const r = radii[i]
          const offset = i * 0.55 + 0.3
          return (
            <g key={i}>
              <circle cx={c} cy={c} r={r} fill="none" stroke={SLATE} strokeOpacity={0.45} strokeWidth={1.3} />
              <foreignObject x={c - 11} y={c - r - 11} width={22} height={22}>
                <div className="dia-shell-name">
                  <K t={SHELL_NAMES[i]} />
                </div>
              </foreignObject>
              {Array.from({ length: n }).map((_, j) => {
                const a = offset + (j * 2 * Math.PI) / n
                const x = c + r * Math.cos(a)
                const y = c + r * Math.sin(a)
                return <circle key={j} cx={x} cy={y} r={5.2} fill={TEAL} stroke="#fff" strokeWidth={1.4} />
              })}
            </g>
          )
        })}
        <circle cx={c} cy={c} r={34} fill="#fdf3e3" stroke={AMBER} strokeWidth={2} />
        <foreignObject x={c - 32} y={c - 15} width={64} height={30}>
          <div className="dia-nucleus">
            <K t={nucleusLabel} />
          </div>
        </foreignObject>
      </svg>
      {caption && (
        <figcaption className="dia-cap">
          <K t={caption} />
        </figcaption>
      )}
    </figure>
  )
}

/* ---------------- ذرّتان قبل الارتباط ---------------- */
function TwoAtoms({ a, b }: { a: { sym: string; shells: number[] }; b: { sym: string; shells: number[] } }) {
  const ea = ELEMENTS[a.sym]
  const eb = ELEMENTS[b.sym]
  const issues = [
    ...validateAtom('TwoAtoms:' + a.sym, ea.z, a.shells),
    ...validateAtom('TwoAtoms:' + b.sym, eb.z, b.shells),
  ]
  if (issues.length) return <IssueGuard issues={issues} />
  return (
    <div className="dia-two">
      <AtomModel protons={ea.z} shells={a.shells} nucleusLabel={`\\mathrm{${a.sym}}`} caption={`${a.sym} : ${a.shells.join('\\text{-}')}`} size={240} />
      <div className="dia-plus" aria-hidden="true">
        <K t="+" />
      </div>
      <AtomModel protons={eb.z} shells={b.shells} nucleusLabel={`\\mathrm{${b.sym}}`} caption={`${b.sym} : ${b.shells.join('\\text{-}')}`} size={240} />
    </div>
  )
}

/* ---------------- تمثيل لويس ---------------- */
function Lewis({
  left,
  right,
  sharedPairs,
  loneLeft,
  loneRight,
}: {
  left: string
  right: string
  sharedPairs: number
  loneLeft: number
  loneRight: number
}) {
  const vl = ELEMENTS[left].shells[ELEMENTS[left].shells.length - 1]
  const vr = ELEMENTS[right].shells[ELEMENTS[right].shells.length - 1]
  const issues = validateLewis('Lewis:' + left + right, vl, vr, sharedPairs, loneLeft, loneRight)
  if (issues.length) return <IssueGuard issues={issues} />
  const lx = 118
  const rx = 262
  const cy = 100
  const mid = (lx + rx) / 2
  const dots: React.ReactElement[] = []
  // الأزواج المشتركة: صفّان عموديان من النقاط بعدد الأزواج (كما في شكل ص15)
  const rowGap = 24
  const startY = cy - ((sharedPairs - 1) * rowGap) / 2
  for (let p = 0; p < sharedPairs; p++) {
    const y = startY + p * rowGap
    dots.push(<circle key={'s' + p + 'a'} cx={mid - 8} cy={y} r={4.6} fill={TEAL} />)
    dots.push(<circle key={'s' + p + 'b'} cx={mid + 8} cy={y} r={4.6} fill={AMBER} />)
  }
  // الأزواج غير المشتركة على الجهات الخارجية
  for (let p = 0; p < loneLeft; p++) {
    const y = cy - ((loneLeft - 1) * 22) / 2 + p * 22
    dots.push(<circle key={'ll' + p + 'a'} cx={lx - 44} cy={y - 6} r={4.6} fill={INK} />)
    dots.push(<circle key={'ll' + p + 'b'} cx={lx - 44} cy={y + 6} r={4.6} fill={INK} />)
  }
  for (let p = 0; p < loneRight; p++) {
    const y = cy - ((loneRight - 1) * 22) / 2 + p * 22
    dots.push(<circle key={'lr' + p + 'a'} cx={rx + 44} cy={y - 6} r={4.6} fill={INK} />)
    dots.push(<circle key={'lr' + p + 'b'} cx={rx + 44} cy={y + 6} r={4.6} fill={INK} />)
  }
  return (
    <figure className="dia dia-lewis">
      <svg viewBox="0 0 380 200" role="img" aria-label={`تمثيل لويس لجزيء ${left}${right}: ${sharedPairs} أزواج مشتركة`}>
        <rect x={mid - 26} y={30} width={52} height={140} rx={12} fill="rgba(14,124,134,0.06)" />
        <foreignObject x={lx - 24} y={cy - 20} width={48} height={40}>
          <div className="dia-symbol">
            <K t={`\\mathrm{${left}}`} />
          </div>
        </foreignObject>
        <foreignObject x={rx - 24} y={cy - 20} width={48} height={40}>
          <div className="dia-symbol">
            <K t={`\\mathrm{${right}}`} />
          </div>
        </foreignObject>
        {dots}
      </svg>
      <figcaption className="dia-legend">
        <span className="lg"><i className="dot dot-shared" /> إلكترونات مشتركة (من الذرّتين)</span>
        <span className="lg"><i className="dot dot-lone" /> أزواج غير مشتركة</span>
      </figcaption>
    </figure>
  )
}

export function QuestionDiagram({ spec }: { spec: DiagramSpec }) {
  if (spec.type === 'atom')
    // لا تعليق نصي هنا: هوية العنصر والتوزيع هما المطلوب استنتاجهما من النموذج
    return <AtomModel protons={spec.protons} shells={spec.shells} nucleusLabel={spec.nucleusLabel} />
  if (spec.type === 'twoAtoms') return <TwoAtoms a={spec.a} b={spec.b} />
  return <Lewis left={spec.left} right={spec.right} sharedPairs={spec.sharedPairs} loneLeft={spec.loneLeft} loneRight={spec.loneRight} />
}

/* ---------------- ذرّة متحركة لشاشة البداية ---------------- */
export function HeroAtom() {
  const shells = [2, 8, 3]
  const c = 170
  const radii = [70, 108, 146]
  return (
    <svg viewBox="0 0 340 340" className="hero-atom" role="img" aria-label="نموذج ذرة الألمنيوم: توزيع 2-8-3">
      <defs>
        <radialGradient id="nucG" cx="50%" cy="42%" r="65%">
          <stop offset="0%" stopColor="#fbe3bd" />
          <stop offset="100%" stopColor="#f0b96a" />
        </radialGradient>
      </defs>
      {shells.map((n, i) => (
        <g key={i}>
          <circle cx={c} cy={c} r={radii[i]} fill="none" stroke={TEAL} strokeOpacity={0.3} strokeWidth={1.4} strokeDasharray={i === 2 ? '5 6' : undefined} />
          <g className={`orbit orbit-${i}`} style={{ transformOrigin: '170px 170px' }}>
            {Array.from({ length: n }).map((_, j) => {
              const a = (j * 2 * Math.PI) / n + i * 0.5
              return (
                <circle
                  key={j}
                  cx={c + radii[i] * Math.cos(a)}
                  cy={c + radii[i] * Math.sin(a)}
                  r={i === 2 ? 6.4 : 5.2}
                  fill={i === 2 ? AMBER : TEAL}
                  stroke="#fff"
                  strokeWidth={1.6}
                />
              )
            })}
          </g>
        </g>
      ))}
      <circle cx={c} cy={c} r={40} fill="url(#nucG)" stroke={AMBER} strokeWidth={2} />
      <foreignObject x={c - 36} y={c - 17} width={72} height={34}>
        <div className="dia-nucleus hero-nuc">
          <K t="13p^{+}" />
        </div>
      </foreignObject>
    </svg>
  )
}

/* ---------------- جزيئات زخرفية للخلفية ---------------- */
export function MoleculeDeco({ kind, className }: { kind: 'water' | 'co2' | 'ring'; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      {kind === 'water' && (
        <g>
          <line x1={60} y1={62} x2={30} y2={38} stroke={SLATE} strokeWidth={4} strokeLinecap="round" />
          <line x1={60} y1={62} x2={90} y2={38} stroke={SLATE} strokeWidth={4} strokeLinecap="round" />
          <circle cx={60} cy={62} r={17} fill={TEAL} />
          <circle cx={30} cy={38} r={10} fill={AMBER} />
          <circle cx={90} cy={38} r={10} fill={AMBER} />
        </g>
      )}
      {kind === 'co2' && (
        <g>
          <line x1={22} y1={60} x2={98} y2={60} stroke={SLATE} strokeWidth={4} strokeLinecap="round" />
          <circle cx={60} cy={60} r={14} fill={INK} />
          <circle cx={22} cy={60} r={11} fill={TEAL} />
          <circle cx={98} cy={60} r={11} fill={TEAL} />
        </g>
      )}
      {kind === 'ring' && (
        <g fill="none" stroke={TEAL} strokeWidth={3}>
          <polygon points="60,18 96,39 96,81 60,102 24,81 24,39" />
          <circle cx={60} cy={18} r={6} fill={AMBER} stroke="none" />
          <circle cx={96} cy={81} r={6} fill={AMBER} stroke="none" />
          <circle cx={24} cy={81} r={6} fill={AMBER} stroke="none" />
        </g>
      )}
    </svg>
  )
}

/* ---------------- قرص النتيجة ---------------- */
export function ScoreDial({ pct }: { pct: number }) {
  const r = 74
  const circ = 2 * Math.PI * r
  const color = pct >= 85 ? '#1c7c4f' : pct >= 60 ? TEAL : pct >= 40 ? AMBER : '#b3402e'
  return (
    <div className="dial">
      <svg viewBox="0 0 180 180">
        <circle cx={90} cy={90} r={r} fill="none" stroke="rgba(13,59,66,0.1)" strokeWidth={13} />
        <circle
          cx={90}
          cy={90}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={13}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - pct / 100)}
          transform="rotate(-90 90 90)"
          className="dial-arc"
        />
      </svg>
      <div className="dial-center">
        <K t={`${Math.round(pct)}\\%`} className="dial-pct" />
        <span className="dial-word">النسبة المئوية</span>
      </div>
    </div>
  )
}
