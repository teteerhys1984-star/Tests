import { Check } from 'lucide-react'
import { lessons, problems } from './data'

export const WA = 'https://wa.me/963930215022'
export const letters = ['أ', 'ب', 'ج', 'د', 'هـ']

export function WaLogo({ size = 40 }: { size?: number }) {
  return (
    <span className="walogo" style={{ width: size, height: size }}>
      <svg viewBox="0 0 24 24" width={size * 0.58} height={size * 0.58} fill="currentColor" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.669.15-.198.297-.767.966-.94 1.164-.173.198-.347.223-.644.074-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.496.099-.198.049-.372-.025-.521-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.197 0-.52.075-.792.372-.272.298-1.04 1.017-1.04 2.48 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.71.306 1.263.489 1.695.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.247-.694.247-1.289.173-1.413-.074-.124-.272-.198-.57-.347M12.05 0C5.46 0 .1 5.36.1 11.95c0 2.106.55 4.16 1.596 5.97L0 24l6.23-1.634a11.93 11.93 0 0 0 5.82 1.48C18.64 23.846 24 18.486 24 11.9S18.64 0 12.05 0zm0 21.83a9.87 9.87 0 0 1-5.06-1.39l-.36-.213-3.7.97.99-3.6-.234-.37a9.92 9.92 0 1 1 8.364 4.603z" />
      </svg>
    </span>
  )
}

/** شريط التواصل (يُستخدم أعلى وأسفل الصفحة) */
export function ContactBar({ variant }: { variant: 'top' | 'bottom' }) {
  return (
    <div className={'contact ' + variant}>
      <div className="wrap contactIn">
        <div className="who">
          <span className="whoTag">{variant === 'top' ? 'إعداد وإشراف' : 'للتواصل والاستفسار'}</span>
          <strong>المهندس سومر شاهين</strong>
        </div>
        <a className="waBtn" href={WA} target="_blank" rel="noreferrer" aria-label="تواصل مع المهندس سومر شاهين عبر واتساب">
          <WaLogo size={variant === 'top' ? 34 : 42} />
          <span className="waTxt">
            <small>راسلني على واتساب</small>
            <b dir="ltr">0930215022</b>
          </span>
        </a>
      </div>
    </div>
  )
}

export function Pips({ n, name }: { n: number; name: string }) {
  return (
    <span className="pips" title={name}>
      <span className="pipsRow" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => <i key={i} className={i <= n ? 'on' : ''} />)}
      </span>
      {name}
    </span>
  )
}

const sub = '₀₁₂₃₄₅₆₇₈₉'
/** تحويل كتابة الطالب إلى صيغة KaTeX */
export function toTex(raw: string) {
  let s = raw
  s = s.replace(/N·m²\/C²/g, '\\mathrm{N\\cdot m^2/C^2}')
  s = s.replace(/[\u0600-\u06FF][\u0600-\u06FF\s]*[\u0600-\u06FF]|[\u0600-\u06FF]/g, (m) => `\\text{${m}}`)
  s = s.replace(/[₀-₉]+/g, (m) => '_{' + [...m].map((c) => sub.indexOf(c)).join('') + '}')
  s = s.replace(/²/g, '^2').replace(/³/g, '^3').replace(/′/g, "'")
  for (let i = 0; i < 4; i++) {
    s = s.replace(/√\(([^()]*)\)/g, '\\sqrt{$1}')
    s = s.replace(/\^\(([^()]*)\)/g, '^{$1}')
    s = s.replace(/\(([^()]*)\)\/\(([^()]*)\)/g, '\\frac{$1}{$2}')
  }
  s = s.replace(/(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)/g, '\\frac{$1}{$2}')
  s = s
    .replace(/×/g, '\\times ').replace(/÷/g, '\\div ').replace(/−/g, '-').replace(/≈/g, '\\approx ')
    .replace(/·/g, '\\cdot ').replace(/μ/g, '\\mu ').replace(/√/g, '\\surd ').replace(/%/g, '\\%')
  s = s.replace(/(\d)\s*(N|cm|m|C)(?![A-Za-z])/g, '$1\\,\\mathrm{$2}')
  return s
}

export const lessonColor = ['coral', 'teal', 'mustard']

/** شريط تبويبات المسائل: لكل مسألة تبويب مستقل مجمّع حسب الدرس */
export function ProblemNav({ cur, set, done, onSummary, summary }: { cur: number; set: (n: number) => void; done?: (n: number) => 0 | 1 | 2; onSummary?: () => void; summary?: boolean }) {
  return (
    <nav className="pnav" aria-label="تبويبات المسائل">
      {lessons.map((L, li) => (
        <div key={li} className={'pgroup c-' + L.color}>
          <div className="pglabel"><span>{L.unit}</span><b>{L.name}</b></div>
          <div className="pbtns">
            {problems.filter((p) => p.lesson === li).map((p) => {
              const st = done ? done(p.id) : 0
              return (
                <button key={p.id} className={(!summary && cur === p.id ? 'current ' : '') + (st === 2 ? 'done ' : st === 1 ? 'some ' : '')} onClick={() => set(p.id)} aria-label={`المسألة ${p.id}`} aria-current={cur === p.id}>
                  <span className="jersey">{p.id}</span>
                  {st === 2 && <Check size={13} className="tick" />}
                </button>
              )
            })}
          </div>
        </div>
      ))}
      {onSummary && (
        <button className={'sumBtn ' + (summary ? 'current' : '')} onClick={onSummary}>ملخص الإجابات</button>
      )}
    </nav>
  )
}
