import { useState } from 'react';
import { EXAM, TOTAL_MARKS } from '../data/exam';
import { FIGS } from '../geo/figures';
import { FigContent, FigureView } from './FigureView';
import { Rich } from './Tex';
import { PartBody } from './PartBody';
import { boardSpec, STATUS_AR, type PartRes, type Result, type Sub } from '../lib/store';
import type { Shape } from '../lib/template';
import { edgesOf } from '../lib/template';

const GREEN = '#0a8a5f';
export function ShapesView({ qid, shapes }: { qid: number; shapes: Shape[] }) {
  const q = EXAM.find((x) => x.id === qid)!;
  const spec = boardSpec(q);
  const W = spec?.w ?? 460, H = spec?.h ?? 340;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="figsvg shapes" style={{ direction: 'ltr' }} aria-label="رسم الطالب">
      {!spec && <rect width={W} height={H} fill="#fff" />}
      {spec && <FigContent spec={spec} />}
      {shapes.map((s, i) =>
        s.t === 'pt' ? (
          <g key={i}><path d={`M${s.p[0].x},${s.p[0].y - 6}l6,6l-6,6l-6,-6z`} fill={GREEN} />{s.name && <text x={s.p[0].x + 12} y={s.p[0].y - 10} fontSize={20} className="plabel" fill={GREEN}>{s.name.replace(/'/g, '′')}</text>}</g>
        ) : s.t === 'seg' ? (
          <line key={i} x1={s.p[0].x} y1={s.p[0].y} x2={s.p[1].x} y2={s.p[1].y} stroke={GREEN} strokeWidth={2.6} strokeLinecap="round" />
        ) : (
          <polygon key={i} points={edgesOf(s).map(([a]) => `${a.x},${a.y}`).join(' ')} fill="rgba(10,138,95,.08)" stroke={GREEN} strokeWidth={2.6} strokeLinejoin="round" />
        )
      )}
    </svg>
  );
}

export function PartCard({ x, sub, teacher, onOverride }: { x: PartRes; sub: Sub; teacher?: boolean; onOverride?: (id: string, v: number | undefined) => void }) {
  const ans = sub.answers[x.p.id] ?? {};
  const ov = sub.override[x.p.id];
  return (
    <div className={`rpart st-${x.status}`}>
      <div className="rphead">
        <span className="rplabel">الفرع ({x.label})</span>
        <span className={`badge b-${x.status}`}>{STATUS_AR[x.status]}</span>
        {x.review && <span className="badge b-review">بانتظار مراجعة المعلم</span>}
        <span className="rpmarks" dir="ltr">{x.final} / {x.p.marks}</span>
        {teacher && (
          <label className="ovr">تعديل العلامة يدوياً
            <input type="number" dir="ltr" min={0} max={x.p.marks} step={0.25} value={ov ?? ''} placeholder={String(x.g.auto)}
              onChange={(e) => onOverride?.(x.p.id, e.target.value === '' ? undefined : Math.max(0, Math.min(x.p.marks, Number(e.target.value))))} />
            {ov !== undefined && <button type="button" className="mini" onClick={() => onOverride?.(x.p.id, undefined)}>إلغاء التعديل</button>}
          </label>
        )}
      </div>
      <p className="rprompt"><Rich s={x.p.prompt} /></p>
      <div className="rcols">
        <section>
          <h5>إجابة الطالب</h5>
          <PartBody part={x.p} mode="review" ans={ans} st={x.g.st} />
        </section>
        {(x.status !== 'correct' || teacher) && (
          <section className="mdlsec">
            <h5>الحل النموذجي</h5>
            <PartBody part={x.p} mode="model" ans={{}} />
          </section>
        )}
      </div>
      <p className="rpart-partial">
        العناصر المطابقة للنموذج: <b dir="ltr">{x.g.earned} / {x.g.total}</b>
        {x.review ? ' — ما لم يطابق النموذج حرفياً لا يُعدّ خاطئاً تلقائياً: ينظر فيه المعلم ويمنح العلامة المستحقة لأي طريقة صحيحة.' : ''}
      </p>
      <details open={teacher}>
        <summary>طرق الحل البديلة المقبولة وعناصر التقييم</summary>
        <h6>طرق بديلة مقبولة</h6>
        <ul>{x.p.alt.map((a, i) => <li key={i}><Rich s={a} /></li>)}</ul>
        <h6>عناصر العلامة (العلامات الجزئية المستحقة)</h6>
        <ul>{x.p.rub.map((a, i) => <li key={i}><Rich s={a} /></li>)}</ul>
        {teacher && (<><h6>أخطاء شائعة وكيفية التعامل معها</h6><ul>{x.p.err.map((a, i) => <li key={i}><Rich s={a} /></li>)}</ul><h6>لا يستحق علامة</h6><p><Rich s={x.p.nc} /></p></>)}
      </details>
    </div>
  );
}

export function ResultView({ sub, res, teacher, onOverride, openAll }: { sub: Sub; res: Result; teacher?: boolean; onOverride?: (id: string, v: number | undefined) => void; openAll?: boolean }) {
  const [only, setOnly] = useState(false);
  return (
    <div className="resview">
      <div className="scorecard">
        <div className="bigscore" dir="ltr"><b>{res.total}</b><span>/ {TOTAL_MARKS}</span></div>
        <div className="scoremeta">
          <h2>{sub.name}</h2>
          <p>النسبة المئوية: <b dir="ltr">{res.pct}%</b></p>
          <ul className="counts">
            <li className="c-correct"><b>{res.counts.correct}</b> فرع صحيح</li>
            <li className="c-partial"><b>{res.counts.partial}</b> بعلامة جزئية</li>
            <li className="c-wrong"><b>{res.counts.wrong}</b> غير صحيح</li>
            <li className="c-empty"><b>{res.counts.empty}</b> غير مجاب</li>
          </ul>
          {res.reviewCount > 0 && <p className="reviewnote">العلامة مبدئية: {res.reviewCount} فرعاً فيه إجابات لم تطابق النموذج حرفياً، وسيراجعها المعلم لمنح العلامة المستحقة لأي طريقة صحيحة.</p>}
        </div>
      </div>
      <div className="qsummary" role="table" aria-label="علامة كل سؤال">
        {EXAM.map((q) => (
          <div key={q.id} className="qs" role="row">
            <span>س{q.id}</span><b dir="ltr">{res.qTotals[q.id]} / {q.marks}</b>
          </div>
        ))}
      </div>
      {teacher && (
        <label className="onlyrev"><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} /> عرض الفروع التي تحتاج مراجعة فقط ({res.reviewCount})</label>
      )}
      {EXAM.map((q) => {
        const ps = res.parts.filter((x) => x.q.id === q.id);
        if (only && !ps.some((x) => x.review)) return null;
        const shapes = sub.board[String(q.id)] ?? [];
        return (
          <details key={q.id} className="rq" open={openAll || (only ? true : undefined)}>
            <summary>
              <span className="qnum">{q.id}</span>
              <span className="qt">{q.title}</span>
              <span className="qu">{q.unit === 1 ? 'الوحدة الأولى' : 'الوحدة الثانية'}</span>
              <b dir="ltr">{res.qTotals[q.id]} / {q.marks}</b>
            </summary>
            <div className="rqbody">
              <p className="stem"><Rich s={q.stem} /></p>
              <div className="rfigs">
                {q.figs.map((f, i) => <FigureView key={f} spec={FIGS[f]} tag={q.figs.length > 1 ? ['①', '②', '③'][i] : undefined} />)}
                {shapes.length > 0 && <figure className="figbox"><span className="figtag">رسم الطالب</span><ShapesView qid={q.id} shapes={shapes} /></figure>}
              </div>
              {ps.filter((x) => !only || x.review).map((x) => <PartCard key={x.p.id} x={x} sub={sub} teacher={teacher} onOverride={onOverride} />)}
            </div>
          </details>
        );
      })}
    </div>
  );
}
