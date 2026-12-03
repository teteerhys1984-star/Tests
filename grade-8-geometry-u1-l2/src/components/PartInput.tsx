import type { AnswerValue, Part } from '../data/types';
import { MathText } from './MathText';

interface Props {
  part: Part;
  index: number;
  value?: AnswerValue;
  onChange: (value: AnswerValue) => void;
}

const LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ'];

export function PartInput({ part, index, value, onChange }: Props) {
  return (
    <fieldset className="part">
      <legend className="sr-only">{`الفرع ${index + 1}`}</legend>
      <div className="part__head">
        <span className="part__tag">{`الفرع ${index + 1}`}</span>
        <span className="part__marks">{part.marks} علامة</span>
      </div>
      <p className="part__prompt">
        <MathText text={part.prompt} />
      </p>

      {part.kind === 'mcq' && (
        <div className="options">
          {part.options.map((option, oi) => {
            const checked = value?.kind === 'choice' && value.value === option.id;
            return (
              <label key={option.id} className={`option${checked ? ' option--on' : ''}`}>
                <input
                  type="radio"
                  name={part.id}
                  value={option.id}
                  checked={checked}
                  onChange={() => onChange({ kind: 'choice', value: option.id })}
                />
                <span className="option__letter">{LETTERS[oi] ?? oi + 1}</span>
                <span className="option__text">
                  <MathText text={option.text} />
                </span>
              </label>
            );
          })}
        </div>
      )}

      {part.kind === 'numeric' && (
        <div className="numeric-grid">
          {part.fields.map((field) => {
            const current = value?.kind === 'numeric' ? (value.values[field.id] ?? '') : '';
            return (
              <label key={field.id} className="numeric">
                <span className="numeric__label">
                  <MathText text={field.label} />
                </span>
                <span className="numeric__row">
                  <input
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    autoComplete="off"
                    value={current}
                    onChange={(e) =>
                      onChange({
                        kind: 'numeric',
                        values: {
                          ...(value?.kind === 'numeric' ? value.values : {}),
                          [field.id]: e.target.value,
                        },
                      })
                    }
                    aria-label={field.label.replace(/\$/g, '')}
                  />
                  {field.unit ? <span className="numeric__unit">{field.unit}</span> : null}
                </span>
              </label>
            );
          })}
        </div>
      )}

      {part.kind === 'boolean' && (
        <div className="boolean">
          <div className="boolean__choices">
            <label className={`option${value?.kind === 'boolean' && value.value === 'true' ? ' option--on' : ''}`}>
              <input
                type="radio"
                name={`${part.id}-choice`}
                checked={value?.kind === 'boolean' && value.value === 'true'}
                onChange={() => onChange({ kind: 'boolean', value: 'true', justification: value?.kind === 'boolean' ? value.justification : '' })}
              />
              <span className="option__text">صح</span>
            </label>
            <label className={`option${value?.kind === 'boolean' && value.value === 'false' ? ' option--on' : ''}`}>
              <input
                type="radio"
                name={`${part.id}-choice`}
                checked={value?.kind === 'boolean' && value.value === 'false'}
                onChange={() => onChange({ kind: 'boolean', value: 'false', justification: value?.kind === 'boolean' ? value.justification : '' })}
              />
              <span className="option__text">خطأ</span>
            </label>
          </div>
          {part.justificationMarks > 0 && (
            <label className="justify">
              <span>التعليل:</span>
              <textarea
                rows={2}
                value={value?.kind === 'boolean' ? value.justification : ''}
                onChange={(e) =>
                  onChange({
                    kind: 'boolean',
                    value: value?.kind === 'boolean' ? value.value : '',
                    justification: e.target.value,
                  })
                }
                placeholder="اكتب تعليلك هنا"
              />
            </label>
          )}
        </div>
      )}

      {part.kind === 'matching' && (
        <div className="matching">
          {part.left.map((left) => {
            const chosen = value?.kind === 'matching' ? (value.values[left.id] ?? '') : '';
            return (
              <div className="matching__row" key={left.id}>
                <span className="matching__left">
                  <MathText text={left.text} />
                </span>
                <span className="matching__arrow" aria-hidden="true">←</span>
                <select
                  value={chosen}
                  aria-label={`مطابقة ${left.text.replace(/\$/g, '')}`}
                  onChange={(e) =>
                    onChange({
                      kind: 'matching',
                      values: {
                        ...(value?.kind === 'matching' ? value.values : {}),
                        [left.id]: e.target.value,
                      },
                    })
                  }
                >
                  <option value="">اختر…</option>
                  {part.right.map((right) => (
                    <option key={right.id} value={right.id}>
                      {right.text.replace(/\$/g, '')}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      )}

      {part.kind === 'proof' && (
        <div className="proof">
          {part.rows.map((row, ri) => {
            const chosen = value?.kind === 'proof' ? (value.values[row.id] ?? '') : '';
            return (
              <div className="proof__row" key={row.id}>
                <span className="proof__num">{ri + 1}</span>
                <span className="proof__text">
                  <MathText text={row.prefix} />{' '}
                  <select
                    value={chosen}
                    aria-label={`اختيار الخطوة ${ri + 1}`}
                    onChange={(e) =>
                      onChange({
                        kind: 'proof',
                        values: {
                          ...(value?.kind === 'proof' ? value.values : {}),
                          [row.id]: e.target.value,
                        },
                      })
                    }
                  >
                    <option value="">اختر…</option>
                    {row.options.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.text.replace(/\$/g, '')}
                      </option>
                    ))}
                  </select>{' '}
                  {row.suffix ? <MathText text={row.suffix} /> : null}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {part.kind === 'text' && (
        <label className="text-answer">
          <span>إجابتك:</span>
          <textarea
            rows={3}
            value={value?.kind === 'text' ? value.value : ''}
            onChange={(e) => onChange({ kind: 'text', value: e.target.value })}
            placeholder="اكتب إجابتك هنا"
          />
        </label>
      )}

      {part.kind === 'multi' && (
        <div className="options">
          {part.options.map((option) => {
            const picked = value?.kind === 'multi' && value.values.includes(option.id);
            return (
              <label key={option.id} className={`option${picked ? ' option--on' : ''}`}>
                <input
                  type="checkbox"
                  checked={picked}
                  onChange={(e) =>
                    onChange({
                      kind: 'multi',
                      values: e.target.checked
                        ? [...(value?.kind === 'multi' ? value.values : []), option.id]
                        : (value?.kind === 'multi' ? value.values : []).filter((v) => v !== option.id),
                    })
                  }
                />
                <span className="option__text">
                  <MathText text={option.text} />
                </span>
              </label>
            );
          })}
        </div>
      )}
    </fieldset>
  );
}
