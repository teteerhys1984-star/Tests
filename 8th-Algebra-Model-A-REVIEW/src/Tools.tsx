import { useEffect, useRef, useState } from 'react';
import type { DetailedHTMLProps } from 'react';
import { MathfieldElement } from 'mathlive';
import { ArrowLeft, ArrowRight, Calculator, ChevronDown, Delete, PenLine, RotateCcw, Undo2, X } from 'lucide-react';
import { MathText, Text } from './MathText';
import { digits } from './grading';
import type { Branch, Field, Response, Value } from './types';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'math-field': DetailedHTMLProps<HTMLAttributes<MathfieldElement>, MathfieldElement>;
    }
  }
}

MathfieldElement.fontsDirectory = '/mathlive/fonts';
MathfieldElement.soundsDirectory = null;

function MathInput({ id, value, label, working, onChange, onFocus, register }: { id: string; value: string; label: string; working?: boolean; onChange: (value: string) => void; onFocus: () => void; register: (el: MathfieldElement | null) => void }) {
  const ref = useRef<MathfieldElement | null>(null);
  const onChangeRef = useRef(onChange);
  const onFocusRef = useRef(onFocus);
  onChangeRef.current = onChange;
  onFocusRef.current = onFocus;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.mathVirtualKeyboardPolicy = 'manual';
    el.menuItems = [];
    el.smartFence = true;
    el.inlineShortcuts = { ...el.inlineShortcuts, sqrt: '\\sqrt{#?}' };
    // Native listeners keep custom-element input/focus reliable across React and touch browsers.
    const input = () => {
      const next = digits(el.value).slice(0, 700);
      if (next !== el.value) el.setValue(next, { silenceNotifications: true });
      onChangeRef.current(next);
    };
    const focus = () => onFocusRef.current();
    el.addEventListener('input', input);
    el.addEventListener('focusin', focus);
    el.addEventListener('focus', focus);
    return () => {
      el.removeEventListener('input', input);
      el.removeEventListener('focusin', focus);
      el.removeEventListener('focus', focus);
    };
  }, []);
  useEffect(() => {
    if (ref.current && ref.current.value !== value) ref.current.setValue(value, { silenceNotifications: true });
  }, [value]);
  return <math-field
    ref={el => { ref.current = el; register(el); }}
    id={id}
    data-field={id}
    className={working ? 'math-input working' : 'math-input'}
    aria-label={label.replace(/\|/g, '')}
    dir="ltr"
    tabIndex={0}
    onPointerDown={() => { onFocus(); ref.current?.focus(); }}
    onClick={() => { onFocus(); ref.current?.focus(); }}
  />;
}

const numberKeys = [
  ['7', '7'], ['8', '8'], ['9', '9'], ['\\div', '\\div'], ['(', '('], [')', ')'],
  ['4', '4'], ['5', '5'], ['6', '6'], ['\\times', '\\times'], ['+', '+'], ['-', '-'],
  ['1', '1'], ['2', '2'], ['3', '3'], ['=', '='], ['<', '<'], ['>', '>'],
  ['0', '0'], ['.', '.'], ['\\frac ab', '\\frac{#@}{#?}'], ['x^2', '^2'], ['\\sqrt{x}', '\\sqrt{#?}'], ['x', 'x'],
];
const symbolKeys = [
  ['\\frac ab', '\\frac{#@}{#?}'], ['x^n', '^{#?}'], ['\\sqrt{x}', '\\sqrt{#?}'], ['x^2', '^2'], ['10^n', '10^{#?}'], ['\\times', '\\times'],
  ['x', 'x'], ['y', 'y'], ['a', 'a'], ['b', 'b'], ['c', 'c'], ['=', '='],
  ['(', '('], [')', ')'], ['[', '['], [']', ']'], ['+', '+'], ['-', '-'],
  ['<', '<'], ['>', '>'], ['\\le', '\\le'], ['\\ge', '\\ge'], ['\\ne', '\\ne'], ['\\div', '\\div'],
];
const keyName = (label: string) => ({ '\\frac ab': 'إدراج كسر', 'x^n': 'إدراج قوة', '\\sqrt{x}': 'إدراج جذر تربيعي', 'x^2': 'إدراج تربيع', '10^n': 'إدراج قوة للعدد 10', '\\times': 'إدراج ضرب', '\\div': 'إدراج قسمة' }[label] ?? `إدراج ${label.replace(/\\/g, '')}`);

function Keyboard({ activeLabel, insert, command }: { activeLabel: string; insert: (s: string) => void; command: (s: 'undo' | 'deleteBackward' | 'moveToPreviousChar' | 'moveToNextChar') => void }) {
  const [tab, setTab] = useState(0);
  const [open, setOpen] = useState(false);
  return <div className="keyboard-wrap">
    <button type="button" className="keyboard-toggle" aria-expanded={open} onClick={() => setOpen(!open)}><Calculator size={18} />{open ? 'إخفاء اللوحة العلمية' : 'إظهار اللوحة العلمية'}<ChevronDown className={open ? 'rotate' : ''} size={17} /></button>
    <aside className={`keyboard ${open ? 'expanded' : ''}`} aria-label="اللوحة العلمية">
      <strong><Calculator size={18} />اللوحة العلمية</strong>
      <div className="keyboard-target">الكتابة في: <Text s={activeLabel} /></div>
      <div className="keyboard-tabs" role="tablist" aria-label="نوع المفاتيح">
        {['الأعداد والعمليات', 'الكسور والرموز'].map((label, i) => <button type="button" role="tab" aria-selected={tab === i} className={tab === i ? 'active' : ''} key={label} onClick={() => setTab(i)}>{label}</button>)}
      </div>
      <div className="keys" dir="ltr">
        {(tab ? symbolKeys : numberKeys).map(([label, value], i) => <button type="button" key={`${label}-${i}`} aria-label={keyName(label)} onPointerDown={e => e.preventDefault()} onClick={() => insert(value)}><MathText s={label} /></button>)}
      </div>
      <div className="keyboard-actions">
        <button type="button" aria-label="تحريك لليمين" onPointerDown={e => e.preventDefault()} onClick={() => command('moveToNextChar')}><ArrowRight size={17} /></button>
        <button type="button" onPointerDown={e => e.preventDefault()} onClick={() => command('undo')}><Undo2 size={15} />تراجع</button>
        <button type="button" onPointerDown={e => e.preventDefault()} onClick={() => command('deleteBackward')}><Delete size={17} />حذف</button>
        <button type="button" aria-label="تحريك لليسار" onPointerDown={e => e.preventDefault()} onClick={() => command('moveToPreviousChar')}><ArrowLeft size={17} /></button>
      </div>
    </aside>
  </div>;
}

function ChoiceField({ branch, field, value, set }: { branch: Branch; field: Field; value?: Value; set: (value: Value) => void }) {
  return <fieldset className={`choice-field ${field.kind === 'boolean' ? 'boolean-field' : ''}`}>
    <legend><Text s={field.label} /></legend>
    <div className="choices">
      {field.options?.map((option, i) => <label className={`choice ${value === String(i) ? 'picked' : ''}`} key={i}>
        <input type="radio" name={`${branch.id}-${field.id}`} checked={value === String(i)} value={String(i)} onChange={() => set(String(i))} />
        {field.kind !== 'boolean' && <span className="choice-letter" dir="ltr">{'ABCD'[i]}</span>}
        <span className="choice-copy"><Text s={option} /></span>
        <span className="radio-dot" aria-hidden="true" />
      </label>)}
    </div>
  </fieldset>;
}

function OrderField({ field, value, set }: { field: Field; value?: Value; set: (value: Value) => void }) {
  const selected = Array.isArray(value) ? value : [];
  return <div className="order-field" aria-label={field.label}>
    <div className="order-chosen">
      {selected.length ? selected.map((key, i) => <div className="ordered-step" key={key}><span className="step-number">{i + 1}</span><Text s={field.options?.[Number(key)] ?? ''} /><button type="button" className="icon-button" aria-label={`إزالة الإجراء ${i + 1}`} onClick={() => set(selected.filter((_, n) => n !== i))}><X size={16} /></button></div>) : <p className="order-empty">اختر الإجراء الأول، ثم الذي يليه. يمكنك إزالة أي إجراء وإعادة ترتيبه.</p>}
    </div>
    <div className="order-options">{field.options?.map((label, i) => !selected.includes(String(i)) && <button type="button" key={i} onClick={() => set([...selected, String(i)])}><span className="order-add">+</span><Text s={label} /></button>)}</div>
    {!!selected.length && <button type="button" className="text-button" onClick={() => set([])}><RotateCcw size={15} />مسح الترتيب</button>}
  </div>;
}

export function CutoutFigure() {
  return <svg viewBox="0 0 340 225" className="cutout-figure" role="img" aria-labelledby="cutout-title" direction="ltr">
    <title id="cutout-title">مستطيل عرضه x وارتفاعه 9، حُذف من أعلى يمينه مستطيل عرضه y وارتفاعه 6</title>
    <defs><pattern id="cutout-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#e8ceac" strokeWidth="2" /></pattern></defs>
    <path d="M50 55H200V155H295V200H50Z" fill="#ffc94c" stroke="#b76a24" strokeWidth="1.5" />
    <rect x="200" y="55" width="95" height="100" fill="url(#cutout-hatch)" stroke="#bda48b" strokeDasharray="5 4" />
    <path d="M50 39V32H295V39 M34 55H27V200H34 M200 47V43H295V47 M305 55H313V155H305" fill="none" stroke="#9b7d60" strokeWidth="1.2" />
    <g fill="#674327" fontSize="17" fontFamily="KaTeX_Main, serif" textAnchor="middle"><text x="172" y="24">x</text><text x="247" y="37">y</text><text x="15" y="133">9</text><text x="326" y="111">6</text><text x="120" y="135" fontSize="28" fill="#a45b14">S</text></g>
  </svg>;
}

export function Editor({ branch, response, onChange }: { branch: Branch; response: Response; onChange: (response: Response) => void }) {
  const [active, setActive] = useState(branch.fields.find(f => f.kind === 'math')?.id ?? '');
  const [notes, showNotes] = useState(!!response._notes);
  const inputs = useRef<Record<string, MathfieldElement | null>>({});
  function set(id: string, value: Value) { onChange({ ...response, [id]: value }); }
  function insert(value: string) {
    const el = inputs.current[active];
    if (!el) return;
    el.focus();
    el.insert(value, { selectionMode: 'placeholder' });
    set(active, digits(el.value));
  }
  function command(value: 'undo' | 'deleteBackward' | 'moveToPreviousChar' | 'moveToNextChar') {
    const el = inputs.current[active];
    if (!el) return;
    el.focus();
    el.executeCommand(value);
    set(active, digits(el.value));
  }
  const activeLabel = branch.fields.find(f => f.id === active)?.label ?? 'الإجابة';
  return <div className={`editor ${branch.keyboard ? 'with-keyboard' : 'without-keyboard'}`} data-branch={branch.id}>
    <div className="fields">
      <div className="fields-heading"><strong><PenLine size={18} />مساحة الإجابة</strong><span>الفرع ({'أبج'[branch.id.charCodeAt(branch.id.length - 1) - 97]})</span></div>
      {branch.legend && <div className="matching-legend">{branch.legend.map((label, i) => <div key={i}><span dir="ltr">{'ABCD'[i]}</span><Text s={label} /></div>)}</div>}
      {branch.fields.map(field => {
        const value = response[field.id];
        if (field.kind === 'choice' || field.kind === 'boolean') return <ChoiceField key={field.id} branch={branch} field={field} value={value} set={v => set(field.id, v)} />;
        if (field.kind === 'order') return <OrderField key={field.id} field={field} value={value} set={v => set(field.id, v)} />;
        if (field.kind === 'select') return <div className="matching-row" key={field.id}><span><Text s={field.label} /></span><select aria-label={`مطابقة ${field.label.replace(/\|/g, '')}`} value={typeof value === 'string' ? value : ''} onChange={e => set(field.id, e.target.value)}><option value="">اختر</option>{field.options?.map((s, i) => <option key={i} value={i}>{s}</option>)}</select></div>;
        return <div className="answer-field" key={field.id}>
          <label htmlFor={`${branch.id}-${field.id}`}><Text s={field.label} />{field.unit && <span className="input-unit">({field.unit})</span>}</label>
          {field.kind === 'math' ? <MathInput id={`${branch.id}-${field.id}`} value={typeof value === 'string' ? value : ''} label={field.label} working={field.working} onChange={v => set(field.id, v)} onFocus={() => setActive(field.id)} register={el => { inputs.current[field.id] = el; }} /> : <div className="number-entry"><input id={`${branch.id}-${field.id}`} className="number-input" type="text" inputMode="decimal" dir="ltr" autoComplete="off" maxLength={150} placeholder="..." value={typeof value === 'string' ? value : ''} onChange={e => set(field.id, digits(e.target.value))} /><button type="button" className="number-sign" title="تبديل الإشارة" aria-label={`تبديل إشارة ${field.label.replace(/\|/g, '')}`} onClick={() => { const current = String(value ?? '').trim(); set(field.id, current.startsWith('-') ? current.slice(1) : `-${current}`); document.getElementById(`${branch.id}-${field.id}`)?.focus(); }}><MathText s={String.raw`\pm`} /></button></div>}
        </div>;
      })}
      {branch.keyboard && <div className="extra-work"><button type="button" className="text-button" aria-expanded={notes} onClick={() => showNotes(!notes)}><PenLine size={15} />{notes ? 'إخفاء الملاحظات الإضافية' : 'إضافة ملاحظات للحل (اختياري)'}</button>{notes && <label className="notes-label">ملاحظاتك وتعليلك الكتابي<textarea dir="auto" maxLength={2000} value={String(response._notes ?? '')} onChange={e => set('_notes', e.target.value)} placeholder="يمكنك توضيح فكرتك هنا. تُحفظ الملاحظات مع إجابتك لمراجعة المعلّم." /></label>}</div>}
    </div>
    {branch.keyboard && <Keyboard activeLabel={activeLabel} insert={insert} command={command} />}
  </div>;
}