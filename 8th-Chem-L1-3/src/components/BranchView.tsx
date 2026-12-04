/* =====================================================================
   عرض فروع السؤال والتقاط الإجابات — بلا أي تغذية راجعة أو تلميحات
   ===================================================================== */
import { K, R } from '../lib/tex'
import type { Branch } from '../data/questions'
import type { Answers } from '../lib/engine'

const LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و']

export function BranchView({
  qn,
  b,
  answers,
  onChange,
}: {
  qn: number
  b: Branch
  answers: Answers
  onChange: (key: string, value: string) => void
}) {
  const key = (s: string) => `${qn}.${b.id}.${s}`
  const val = (s: string) => answers[key(s)]

  return (
    <section className="branch" aria-label={`الفرع ${b.id}`}>
      <header className="branch-head">
        <span className="branch-letter">{LETTERS[['a', 'b', 'c', 'd', 'e', 'f'].indexOf(b.id)] ?? b.id}</span>
        <p className="branch-prompt">
          <R s={b.prompt} />
        </p>
        <span className="marks-chip" title="علامة الفرع">
          <K t={String(b.marks)} /> علامة
        </span>
      </header>

      {b.kind === 'mcq' && (
        <div className="opts" role="radiogroup" aria-label={b.prompt}>
          {b.choices.map((c, i) => {
            const sel = val('0') === String(i)
            return (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={sel}
                className={'opt' + (sel ? ' sel' : '')}
                onClick={() => onChange(key('0'), String(i))}
              >
                <span className="opt-letter">{LETTERS[i]}</span>
                <span className="opt-body">
                  <R s={c} />
                </span>
                <span className="opt-check" aria-hidden="true">
                  <svg viewBox="0 0 20 20" width="14" height="14"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
              </button>
            )
          })}
        </div>
      )}

      {b.kind === 'tf' && (
        <div className="tf-list">
          {b.statements.map((s, i) => (
            <div className="tf-row" key={i}>
              <p className="tf-text">
                <R s={s.text} />
              </p>
              <div className="tf-btns" role="radiogroup" aria-label="صواب أم خطأ">
                {(['true', 'false'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={val(String(i)) === v}
                    className={'tf-btn' + (val(String(i)) === v ? ' sel' : '')}
                    onClick={() => onChange(key(String(i)), v)}
                  >
                    {v === 'true' ? 'صواب' : 'خطأ'}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {b.kind === 'match' && (
        <div className="match-list">
          {b.left.map((l, i) => (
            <div className="match-row" key={i}>
              <span className="match-left">
                <R s={l} />
              </span>
              <span className="match-arrow" aria-hidden="true">⟵</span>
              <div className="match-opts" role="radiogroup" aria-label={l}>
                {b.right.map((r, j) => (
                  <button
                    key={j}
                    type="button"
                    role="radio"
                    aria-checked={val(String(i)) === String(j)}
                    className={'chip' + (val(String(i)) === String(j) ? ' sel' : '')}
                    onClick={() => onChange(key(String(i)), String(j))}
                  >
                    <R s={r} />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {b.kind === 'num' && (
        <div className="num-wrap">
          <input
            type="text"
            inputMode="numeric"
            dir="ltr"
            className="num-input"
            placeholder={b.hint ?? 'عدد'}
            value={val('0') ?? ''}
            onChange={(e) => onChange(key('0'), e.target.value)}
            aria-label={b.prompt}
          />
          <span className="num-hint">اكتب الأرقام الإنجليزية 0–9</span>
        </div>
      )}

      {b.kind === 'cells' && (
        <div className="tbl-scroll">
          <table className="sci-tbl">
            <thead>
              <tr>
                {b.columns.map((c, i) => (
                  <th key={i}>
                    <R s={c} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((row, ri) => (
                <tr key={ri}>
                  <td className="row-label">
                    <R s={row.label} />
                  </td>
                  {row.given.map((g, gi) => (
                    <td key={'g' + gi} className="given">
                      <R s={g} />
                    </td>
                  ))}
                  {row.cells.map((c, ci) => {
                    const k = key(`${ri}.${ci}`)
                    if ('num' in c)
                      return (
                        <td key={ci}>
                          <input
                            type="text"
                            inputMode="numeric"
                            dir="ltr"
                            className="num-input cell-num"
                            placeholder="؟"
                            value={answers[k] ?? ''}
                            onChange={(e) => onChange(k, e.target.value)}
                            aria-label={`${row.label} — ${b.columns[row.given.length + ci]}`}
                          />
                        </td>
                      )
                    return (
                      <td key={ci}>
                        <div className="cell-opts" role="radiogroup" aria-label={`${row.label} — ${b.columns[row.given.length + ci]}`}>
                          {c.choices.map((ch, j) => (
                            <button
                              key={j}
                              type="button"
                              role="radio"
                              aria-checked={answers[k] === String(j)}
                              className={'chip' + (answers[k] === String(j) ? ' sel' : '')}
                              onClick={() => onChange(k, String(j))}
                            >
                              <R s={ch} />
                            </button>
                          ))}
                        </div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {b.kind === 'builder' && (
        <div className="builder">
          <div className="builder-formula" dir="ltr">
            <K t={`\\mathrm{${b.cation}}`} className="builder-sym" />
            <input
              type="text"
              inputMode="numeric"
              dir="ltr"
              className="num-input builder-x"
              placeholder="؟"
              value={val('x') ?? ''}
              onChange={(e) => onChange(key('x'), e.target.value)}
              aria-label={`العدد السفلي بعد ${b.cation}`}
            />
            <K t={`\\mathrm{${b.anion}}`} className="builder-sym" />
            <input
              type="text"
              inputMode="numeric"
              dir="ltr"
              className="num-input builder-x"
              placeholder="؟"
              value={val('y') ?? ''}
              onChange={(e) => onChange(key('y'), e.target.value)}
              aria-label={`العدد السفلي بعد ${b.anion}`}
            />
          </div>
          <div className="builder-br">
            <span className="builder-q">هل تحتاج الصيغة أقواساً حول الجذر؟</span>
            <div className="cell-opts" role="radiogroup" aria-label="الأقواس">
              {['نعم، لأن الجذر يتكرر', 'لا حاجة إلى أقواس'].map((c, j) => (
                <button
                  key={j}
                  type="button"
                  role="radio"
                  aria-checked={val('br') === String(j)}
                  className={'chip' + (val('br') === String(j) ? ' sel' : '')}
                  onClick={() => onChange(key('br'), String(j))}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
