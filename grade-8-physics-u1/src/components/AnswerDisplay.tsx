import { EXAM_META, type ExamPart } from '../data/questions'
import { formatClockParts, parseNum, type AnswersMap } from '../lib/engine'
import { K, Rich } from '../lib/tex'

export function ClockK({ sec }: { sec: number }) {
  const [mm, ss] = formatClockParts(sec).split(':')
  return <K t={`\\text{${mm}{:}${ss}}`} />
}

export function BrandMark({ small = false }: { small?: boolean }) {
  return (
    <div className={small ? 'brandmark brandmark-sm' : 'brandmark'} aria-hidden="true">
      <svg width={small ? 18 : 26} height={small ? 18 : 26} viewBox="0 0 26 26" fill="none">
        <path
          d="M4 22 L4 10"
          stroke="#7fd0d8"
          strokeWidth={small ? 2.4 : 2.2}
          strokeLinecap="round"
        />
        <path
          d="M4 22 L16 22"
          stroke="#bcd6f2"
          strokeWidth={small ? 2.4 : 2.2}
          strokeLinecap="round"
        />
        <path
          d="M4 22 L16 10"
          stroke="#ffffff"
          strokeWidth={small ? 2.6 : 2.4}
          strokeLinecap="round"
        />
        {!small && (
          <path
            d="M16 10 l-4.6 .6 M16 10 l-.6 4.6"
            stroke="#ffffff"
            strokeWidth="2"
            strokeLinecap="round"
          />
        )}
      </svg>
    </div>
  )
}

export function StudentAnswer({ part, answers }: { part: ExamPart; answers: AnswersMap }) {
  const v = answers[part.id]
  if (v == null || String(v).trim() === '') {
    return <span className="text-[var(--ink-3)]">لم يُجب</span>
  }
  if (part.type === 'mcq') {
    const o = part.options.find((x) => x.c === v)
    return (
      <span>
        <b className="opt-code opt-code-inline">{v}</b> {o ? <Rich text={o.t} /> : null}
      </span>
    )
  }
  if (part.type === 'tf') {
    return <span>{v === 'T' ? 'صواب' : 'خطأ'}</span>
  }
  if (part.type === 'num') {
    const pn = parseNum(v)
    return (
      <span>
        {Number.isFinite(pn) ? <K t={String(pn)} /> : <span dir="ltr">{v}</span>}{' '}
        <K t={part.unit} />
      </span>
    )
  }
  if (part.type === 'select') {
    return <span>{part.options[Number(v)] ?? ''}</span>
  }
  return <span className="whitespace-pre-wrap">{v}</span>
}

export function CorrectAnswer({ part }: { part: ExamPart }) {
  if (part.type === 'mcq') {
    const o = part.options.find((x) => x.c === part.answer)
    return (
      <span>
        <b className="opt-code opt-code-inline">{part.answer}</b> {o ? <Rich text={o.t} /> : null}
      </span>
    )
  }
  if (part.type === 'tf') {
    return <span>{part.answer === 'T' ? 'صواب' : 'خطأ'}</span>
  }
  if (part.type === 'num') {
    return (
      <span>
        <K t={String(part.answer)} /> <K t={part.unit} />
      </span>
    )
  }
  if (part.type === 'select') {
    return <span>{part.options[part.answer]}</span>
  }
  return (
    <span>
      <Rich text={part.model} />
    </span>
  )
}

export function ContactBar({ onOpenTeacher }: { onOpenTeacher: () => void }) {
  return (
    <footer id="contact-bar">
      <div className="max-w-5xl mx-auto px-4 py-5 flex flex-wrap items-center gap-x-8 gap-y-3">
        <div className="flex items-center gap-3">
          <span
            className="w-10 h-10 rounded-full bg-[rgba(255,255,255,0.14)] border border-[rgba(255,255,255,0.25)] flex items-center justify-center"
            aria-hidden="true"
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0"
                stroke="#7fd0d8"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <div>
            <p className="text-[0.72rem] text-[#9fc0e2]">إعداد وإشراف</p>
            <p className="font-extrabold text-[1rem]">{EXAM_META.author}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-wrap ms-auto">
          <a className="contact-link" href={`tel:${EXAM_META.phone}`} title="اتصال هاتفي">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
            <span dir="ltr">{EXAM_META.phone}</span>
          </a>
          <a
            className="contact-link wa-link"
            href={EXAM_META.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            title="مراسلة عبر واتساب"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"
              />
            </svg>
            WhatsApp
          </a>
        </div>
        <button
          id="btn-teacher-entry"
          type="button"
          onClick={onOpenTeacher}
          className="text-[0.74rem] text-[#8fb2d6] hover:text-white underline underline-offset-4 transition-colors cursor-pointer bg-transparent border-0"
        >
          دخول المعلم
        </button>
      </div>
    </footer>
  )
}
