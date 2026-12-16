import type { Answer, FieldDef } from '../data/types';
import { FIGS } from '../figures/figs';
import { Tx, renderTex } from '../lib/math';

export function FigureView({ id, compact }: { id: string; compact?: boolean }) {
  const f = FIGS[id];
  if (!f) return null;
  return (
    <figure className={compact ? 'fig fig-compact' : 'fig'}>
      <div className="fig-box" role="group" aria-label={f.alt}>
        {f.node}
      </div>
      {f.legend && f.legend.length > 0 && (
        <ul className="fig-legend">
          {f.legend.map((l, i) => (
            <li key={i}>
              {l.c && <span className="sw" style={{ background: l.c }} aria-hidden />}
              {l.n && <span className="nb">{l.n}</span>}
              <Tx s={l.t} />
            </li>
          ))}
        </ul>
      )}
      {f.caption && (
        <figcaption>
          <Tx s={f.caption} />
        </figcaption>
      )}
    </figure>
  );
}

interface FieldProps<T extends FieldDef> {
  def: T;
  value: Answer | undefined;
  onChange: (v: Answer | undefined) => void;
}

export function ChoiceInput({ def, value, onChange }: FieldProps<Extract<FieldDef, { type: 'choice' }>>) {
  const hasFig = def.options.some((o) => o.fig);
  return (
    <div className="field">
      {def.label && (
        <div className="f-label">
          <Tx s={def.label} />
        </div>
      )}
      <div className={`choices ${hasFig ? 'choices-fig' : ''}`} role="radiogroup">
        {def.options.map((o) => {
          const sel = value === o.k;
          return (
            <button
              key={o.k}
              type="button"
              role="radio"
              aria-checked={sel}
              className={`opt ${sel ? 'sel' : ''}`}
              onClick={() => onChange(sel ? undefined : o.k)}
            >
              {def.letters && (
                <span className="opt-key" dir="ltr">
                  {o.k}
                </span>
              )}
              {!def.letters && <span className="opt-dot" aria-hidden />}
              <span className="opt-body">{o.fig ? <FigureView id={o.fig} compact /> : <Tx s={o.t ?? ''} />}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function NumInput({ def, value, onChange }: FieldProps<Extract<FieldDef, { type: 'num' }>>) {
  const cur = (value && typeof value === 'object' && !Array.isArray(value) ? value : { v: '', u: def.units?.[0].u ?? '' }) as { v: string; u: string };
  const set = (patch: Partial<{ v: string; u: string }>) => {
    const next = { ...cur, ...patch, u: patch.u ?? cur.u ?? def.units?.[0].u ?? '' };
    onChange(next);
  };
  return (
    <div className="field field-num">
      {def.label && (
        <div className="f-label">
          <Tx s={def.label} />
        </div>
      )}
      <div className="num-row" dir="ltr">
        <input
          type="text"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          className="num-input"
          placeholder="…"
          aria-label="الإجابة العددية"
          value={cur.v}
          onChange={(e) => set({ v: e.target.value })}
        />
        {def.units ? (
          <select className="unit-select" aria-label="الوحدة" value={cur.u || def.units[0].u} onChange={(e) => set({ u: e.target.value })}>
            {def.units.map((u) => (
              <option key={u.u} value={u.u}>
                {u.u}
              </option>
            ))}
          </select>
        ) : def.unit ? (
          <span className="unit tx" dangerouslySetInnerHTML={{ __html: renderTex(def.unit) }} />
        ) : null}
      </div>
    </div>
  );
}

export function TextInput({ def, value, onChange }: FieldProps<Extract<FieldDef, { type: 'text' }>>) {
  return (
    <div className="field">
      {def.label && (
        <div className="f-label">
          <Tx s={def.label} />
        </div>
      )}
      <textarea
        className="text-input"
        rows={4}
        placeholder="اكتب إجابتك هنا…"
        aria-label="الإجابة"
        value={typeof value === 'string' ? value : ''}
        onChange={(e) => onChange(e.target.value === '' ? undefined : e.target.value)}
      />
    </div>
  );
}

export function OrderInput({ def, value, onChange }: FieldProps<Extract<FieldDef, { type: 'order' }>>) {
  const recorded = Array.isArray(value);
  const order = recorded ? (value as string[]) : def.initial;
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="field">
      {def.label && (
        <div className="f-label">
          <Tx s={def.label} />
        </div>
      )}
      <ol className="order-list">
        {order.map((k, i) => (
          <li key={k} className="order-item">
            <span className="order-n" dir="ltr">
              {i + 1}
            </span>
            <span className="order-t">
              <Tx s={def.items.find((x) => x.k === k)?.t ?? ''} />
            </span>
            <span className="order-btns">
              <button type="button" className="mini-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label="تحريك إلى الأعلى">
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button type="button" className="mini-btn" onClick={() => move(i, 1)} disabled={i === order.length - 1} aria-label="تحريك إلى الأسفل">
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </span>
          </li>
        ))}
      </ol>
      {!recorded && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange([...order])}>
          اعتماد الترتيب الحالي
        </button>
      )}
      {recorded && <div className="order-saved">تم حفظ الترتيب</div>}
    </div>
  );
}

export function FieldInput(props: FieldProps<FieldDef>) {
  const { def } = props;
  switch (def.type) {
    case 'choice':
      return <ChoiceInput {...(props as FieldProps<typeof def>)} def={def} />;
    case 'num':
      return <NumInput {...(props as FieldProps<typeof def>)} def={def} />;
    case 'text':
      return <TextInput {...(props as FieldProps<typeof def>)} def={def} />;
    case 'order':
      return <OrderInput {...(props as FieldProps<typeof def>)} def={def} />;
  }
}
