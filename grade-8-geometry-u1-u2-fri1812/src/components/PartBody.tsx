import { Fragment, type ReactNode } from 'react';
import { Tex } from './Tex';
import { parsePart, type Part, type PartAns, type St, type Tok, type Item } from '../lib/template';

export type Mode = 'exam' | 'review' | 'model' | 'preview';

let lastInput: HTMLInputElement | null = null;
export function insertAtCursor(sym: string) {
  const el = lastInput;
  if (!el) return;
  const s = el.selectionStart ?? el.value.length, e = el.selectionEnd ?? s;
  const v = el.value.slice(0, s) + sym + el.value.slice(e);
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, v);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.focus();
  el.setSelectionRange(s + sym.length, s + sym.length);
}

export function SymbolBar() {
  const syms = ['∥', '⊥', '≅', '∠', '△', '½', '×', '÷', '°', '≠', '∈', '²', '′', '(', ')', '[', ']', '/'];
  return (
    <div className="symbar" role="toolbar" aria-label="رموز رياضية">
      <span>رموز :</span>
      {syms.map((s) => (
        <button key={s} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => insertAtCursor(s)} aria-label={`إدراج ${s}`}>{s}</button>
      ))}
    </div>
  );
}

function Toks({ toks, rb }: { toks: Tok[]; rb: (id: string) => ReactNode }) {
  const render = (t: Tok, i: number): ReactNode =>
    t.t === 'x' ? <span key={i}>{t.s}</span>
      : t.t === 'm' ? <Tex key={i} m={t.s} />
      : t.t === 'b' ? <Fragment key={i}>{rb(t.id)}</Fragment>
      : (
        <span key={i} className="frac" dir="ltr">
          <span className="fn"><Toks toks={t.n} rb={rb} /></span>
          <span className="fd"><Toks toks={t.d} rb={rb} /></span>
        </span>
      );

  const isLatinText = (t: Tok | undefined) => t?.t === 'x' && /[A-Za-z0-9]/.test(t.s) && !/[\u0600-\u06FF]/.test(t.s);
  const startsLtrRun = (t: Tok) => t.t === 'm' || isLatinText(t);
  const out: ReactNode[] = [];
  for (let i = 0; i < toks.length;) {
    const first = toks[i];
    if (!startsLtrRun(first)) {
      out.push(render(first, i));
      i++;
      continue;
    }

    // Keep an equation segment, its answer blank, and its unit in ONE bidi-isolated
    // LTR run. Plain Latin expressions are handled too (e.g. "MN = [blank] cm").
    // Separate inline nodes inside an RTL paragraph can otherwise reorder ("cm" before "OA = 7").
    const run: Tok[] = [first];
    let j = i + 1;
    while (j < toks.length) {
      const current = toks[j];
      if (current.t === 'b' || current.t === 'm' || isLatinText(current)) {
        run.push(current);
        j++;
        continue;
      }
      if (current.t === 'x' && /^\s+$/.test(current.s) && j + 1 < toks.length && (toks[j + 1].t === 'b' || startsLtrRun(toks[j + 1]))) {
        run.push(current, toks[j + 1]);
        j += 2;
        continue;
      }
      break;
    }
    out.push(<span className="math-run" dir="ltr" key={`math-${i}`}>{run.map((t, k) => render(t, i + k))}</span>);
    i = j;
  }
  return <>{out}</>;
}

interface Props {
  part: Part; mode: Mode; ans: PartAns; onAns?: (id: string, v: string) => void; st?: Record<string, St>;
}

export function PartBody({ part, mode, ans, onAns, st }: Props) {
  const parsed = parsePart(part);
  const wrapL = (it: Item) => (it.wrap === '[' ? '[' : it.wrap === '(' ? '(' : '');
  const wrapR = (it: Item) => (it.wrap === '[' ? ']' : it.wrap === '(' ? ')' : '');
  const width = (it: Item) => {
    const m = Math.max(...it.ans.map((a) => a.length), 1);
    return it.kind === 'k' ? Math.max(10, Math.min(m + 2, 16)) : it.kind === 't' ? Math.max(8, Math.min(m + 3, 18)) : Math.max(4.2, m + 2.4);
  };
  const isAr = (it: Item) => it.kind === 't' || it.kind === 'k';

  const rb = (id: string): ReactNode => {
    const it = parsed.byId[id];
    if (!it) return null;
    if (mode === 'exam') {
      return (
        <span className="bw" dir="ltr">
          {wrapL(it)}
          <input className={`blank k-${it.kind}`} dir={isAr(it) ? 'rtl' : 'ltr'} style={{ width: `${width(it)}ch` }} value={ans[id] ?? ''}
            onChange={(e) => onAns?.(id, e.target.value)} onFocus={(e) => { lastInput = e.currentTarget; }}
            autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label="فراغ للإجابة" />
          {wrapR(it)}
        </span>
      );
    }
    if (mode === 'model') return <span className="bw rb mdl" dir="ltr">{wrapL(it)}<b dir={isAr(it) ? 'rtl' : 'ltr'}>{it.ans[0]}</b>{wrapR(it)}</span>;
    if (mode === 'preview') return <span className="bw rb mdl" dir="ltr">{wrapL(it)}<b dir={isAr(it) ? 'rtl' : 'ltr'}>{ans[id]?.trim() || '—'}</b>{wrapR(it)}</span>;
    const s = st?.[id] ?? 'empty';
    return (
      <span className={`bw rb ${s}`} dir="ltr">
        {wrapL(it)}<b dir={isAr(it) ? 'rtl' : 'ltr'}>{ans[id]?.trim() || '—'}</b>{wrapR(it)}
        {s !== 'ok' && <em className="rbm" dir={isAr(it) ? 'rtl' : 'ltr'}>{it.ans[0]}</em>}
      </span>
    );
  };

  const toggles = (id: string, labels: [string, string], correct: string) => {
    const val = ans[id];
    const s = st?.[id] ?? 'empty';
    if (mode === 'exam')
      return (
        <span className="tfbtns" role="radiogroup">
          {[['t', labels[0]], ['f', labels[1]]].map(([v, l]) => (
            <button key={v} type="button" role="radio" aria-checked={val === v} className={`tfb ${val === v ? 'on' : ''}`} onClick={() => onAns?.(id, val === v ? '' : v)}>{l}</button>
          ))}
        </span>
      );
    const show = mode === 'model' ? correct : val;
    return (
      <span className={`tfbtns rv ${mode === 'review' ? s : 'mdl'}`}>
        <b>{show ? (show === 't' ? labels[0] : labels[1]) : '—'}</b>
        {mode === 'review' && s !== 'ok' && <em className="rbm">{correct === 't' ? labels[0] : labels[1]}</em>}
      </span>
    );
  };

  return (
    <div className="partbody">
      {parsed.blocks.map((b, i) => {
        if (b.k === 'p') return <p key={i} className="ln rtl" dir="rtl"><Toks toks={b.toks} rb={rb} /></p>;
        if (b.k === 'l') return <div key={i} className="ln ltr" dir="ltr"><Toks toks={b.toks} rb={rb} /></div>;
        if (b.k === 'proof')
          return (
            <div key={i} className="proof" role="table">
              {b.head && <div className="prow phead" role="row"><span className="pn">#</span><span>{b.head[0]}</span><span>{b.head[1]}</span></div>}
              {b.rows.map((r, j) => (
                <div key={j} className="prow" role="row">
                  <span className="pn">{j + 1}</span>
                  <div className={`pcell ${r.sRtl ? 'rtl' : 'ltr'}`} dir={r.sRtl ? 'rtl' : 'ltr'}><Toks toks={r.s} rb={rb} /></div>
                  <div className={`pcell ${r.rRtl ? 'rtl' : 'ltr'}`} dir={r.rRtl ? 'rtl' : 'ltr'}><Toks toks={r.r} rb={rb} /></div>
                </div>
              ))}
            </div>
          );
        if (b.k === 'choice') {
          const it = parsed.byId[b.id];
          const val = ans[b.id];
          const s = st?.[b.id] ?? 'empty';
          return (
            <div key={i} className="choice">
              <p className="ln rtl" dir="rtl"><Toks toks={b.q} rb={rb} /></p>
              <div className="opts" role="radiogroup">
                {b.opts.map((o, j) => {
                  const on = (mode === 'model' ? String(it.correct) : val) === String(j);
                  const right = mode !== 'exam' && String(it.correct) === String(j);
                  return (
                    <button key={j} type="button" role="radio" aria-checked={on} disabled={mode !== 'exam'}
                      className={`opt ${on ? 'on' : ''} ${mode === 'review' && on ? s : ''} ${right && mode === 'review' ? 'right' : ''}`}
                      onClick={() => onAns?.(b.id, val === String(j) ? '' : String(j))}>
                      <span className="dot" /><Toks toks={o} rb={rb} />
                    </button>
                  );
                })}
              </div>
            </div>
          );
        }
        return (
          <div key={i} className="tf">
            {b.head && <p className="ln rtl tfhead" dir="rtl"><Toks toks={b.head} rb={rb} /></p>}
            {b.rows.map((r) => (
              <div key={r.id} className="tfrow">
                <div className="tfq" dir="rtl"><Toks toks={r.toks} rb={rb} /></div>
                {toggles(r.id, ['صح', 'خطأ'], parsed.byId[r.id].correct ? 't' : 'f')}
              </div>
            ))}
          </div>
        );
      })}
      {(mode === 'review' || mode === 'preview') && ans.__note?.trim() && <p className="stnote"><b>ملاحظة الطالب للمعلم:</b> {ans.__note}</p>}
    </div>
  );
}
