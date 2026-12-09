import { useEffect, useState, type FormEvent } from 'react'
import { ContactBar } from '../App'
import { EXAM_TITLE_AR } from '../config'
import {
  QUESTION_COUNT,
  MARK_PER_QUESTION,
  TOTAL_MARKS,
} from '../data/questions'
import { loadAttempt, newAttemptId, emptyAnswers, saveAttempt, type AttemptState } from '../lib/engine'
import { sound } from '../lib/sound'

interface Props {
  onStarted: (state: AttemptState) => void
  showToast: (message: string) => void
}

export function Start({ onStarted, showToast }: Props) {
  const [name, setName] = useState('')
  const [error, setError] = useState(false)
  const [resume, setResume] = useState<AttemptState | null>(null)

  useEffect(() => {
    const saved = loadAttempt()
    if (saved) {
      setResume(saved)
      setName(saved.studentName)
    }
  }, [])

  const begin = (state: AttemptState) => {
    saveAttempt(state)
    sound.start()
    onStarted(state)
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError(true)
      return
    }
    setError(false)
    if (resume && resume.studentName === trimmed) {
      showToast('استُعيدت محاولتك المحفوظة من هذا المتصفح.')
      begin({ ...resume, studentName: trimmed })
      return
    }
    begin({
      version: 1,
      attemptId: newAttemptId(),
      studentName: trimmed,
      answers: resume && resume.studentName === trimmed ? resume.answers : emptyAnswers(),
      index: 0,
      startAt: new Date().toISOString(),
    })
  }

  return (
    <section className="screen" data-screen="start">
      <header className="hero">
        <div className="hero-topline">
          <span className="hero-chip">الصف الثامن</span>
          <span className="hero-chip hero-chip-quiet">اختيار من متعدد</span>
        </div>
        <h1>اختبار الفيزياء التفاعلي</h1>
        <p className="hero-lead">
          عشرة أسئلة، لكل سؤال أربعة خيارات وإجابة صحيحة واحدة. لا يوجد مؤقت، وتُحفظ إجاباتك
          تلقائياً في هذا المتصفح.
        </p>
        <ul className="hero-facts">
          <li>
            <strong>{QUESTION_COUNT}</strong> أسئلة
          </li>
          <li>
            <strong>{TOTAL_MARKS}</strong> علامة
          </li>
          <li>
            <strong>{MARK_PER_QUESTION}</strong> علامات لكل سؤال
          </li>
        </ul>
        <p className="hero-sr-only">{EXAM_TITLE_AR}</p>
      </header>

      <form className="start-card" id="start-form" noValidate onSubmit={onSubmit}>
        <label className="field-label" htmlFor="student-name">
          اسم الطالب
        </label>
        <input
          className="field-input"
          id="student-name"
          name="studentName"
          type="text"
          autoComplete="name"
          required
          maxLength={60}
          placeholder="اكتب اسمك الكامل"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            if (error && e.target.value.trim()) setError(false)
          }}
        />
        <p className="field-error" id="name-error" role="alert" hidden={!error}>
          لا يبدأ الاختبار قبل إدخال الاسم.
        </p>
        <button className="btn btn-primary btn-block" type="submit" id="start-btn">
          ابدأ الاختبار
        </button>
        <p className="start-note" id="resume-note" hidden={resume === null}>
          توجد محاولة محفوظة في هذا المتصفح باسم «{resume?.studentName}»؛ سيُستأنف التقدم عند البدء.
        </p>
      </form>

      <ContactBar />
    </section>
  )
}
