import { Fig } from "./Fig";
import { Tx } from "../lib/tx";
import { EX_SUB, MCQ_LETTERS, ORD, ORD_F, RULES } from "../data";
import type { ExamData } from "../data/types";

export function PaperHeader({ id, name }: { id: string; name?: string }) {
  return (
    <>
      <div className="hdr">
        <div>
          الجمهورية العربية السورية
          <br />
          وزارة التربية والتعليم
          <br />
          مادة الرياضيات
        </div>
        <div className="c">
          اختبار الفصل الأول
          <br />
          الصف الثامن
          <br />
          العام الدراسي 2026/2027
          <br />
          النموذج: <b dir="ltr" style={{ fontFamily: "KaTeX_Main, serif", fontSize: 20 }}>{id}</b>
        </div>
        <div>
          الاسم: {name ? <b>{name}</b> : "…………………………"}
          <br />
          الشعبة: ………………
          <br />
          المدة: ساعة ونصف
          <br />
          الدرجة: {RULES.grand} درجة
        </div>
      </div>
      <hr />
    </>
  );
}

export function Sheet({ id, exam, name }: { id: string; exam: ExamData; name?: string }) {
  return (
    <article className="sheet" dir="rtl">
      <PaperHeader id={id} name={name} />
      <h4>
        <span>أولاً: أجب عن السؤالين الآتيين:</span>
        <span>(70 درجة للأول – 30 درجة للثاني)</span>
      </h4>
      <h4 style={{ fontSize: 15.5 }}>السؤال الأول: اختر الإجابة الصحيحة لخمسة فقط من الأسئلة الستة الآتية، ثم انقلها إلى ورقة إجابتك:</h4>
      {exam.mcq.map((q, i) => (
        <div key={i}>
          <div className="q">
            {i + 1}) <Tx s={q.q} />
          </div>
          <div className="opts">
            {q.o.map((o, j) => (
              <div key={j}>
                <b>{MCQ_LETTERS[j]}</b>
                <Tx s={o} />
              </div>
            ))}
          </div>
        </div>
      ))}
      <h4 style={{ fontSize: 15.5 }}>السؤال الثاني: اختر ثلاثة فقط من الأسئلة الآتية، ثم أكمل الفراغات بما يناسبها على ورقة إجابتك:</h4>
      {exam.fill.map((f, i) => (
        <div className="q" key={i}>
          {i + 1}) <Tx s={f.q} />
        </div>
      ))}
      <h4>
        <span>ثانياً: حُلّ أربعة فقط من التمارين الخمسة الآتية:</span>
        <span>(75 درجة لكل تمرين)</span>
      </h4>
      {exam.ex.map((x, i) => (
        <div key={i}>
          <h4 style={{ fontSize: 15.5 }}>
            التمرين {ORD[i]}: {x.intro ? <Tx s={x.intro} /> : EX_SUB[i]}
          </h4>
          {x.fig ? (
            <div className="figrow">
              <Fig spec={x.fig} />
              <div>
                {x.parts.map((p, j) => (
                  <div className="q" key={j}>
                    {j + 1}) <Tx s={p.q} />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            x.parts.map((p, j) => (
              <div className="q" key={j}>
                {j + 1}) <Tx s={p.q} />
              </div>
            ))
          )}
        </div>
      ))}
      <h4>
        <span>ثالثاً: حُلّ مسألتين فقط من المسائل الثلاث الآتية:</span>
        <span>(100 درجة لكل مسألة)</span>
      </h4>
      {exam.pb.map((x, i) => (
        <div key={i}>
          <h4 style={{ fontSize: 15.5 }}>المسألة {ORD_F[i]}:</h4>
          <div className="figrow">
            <Fig spec={x.fig} />
            <div>
              <div className="q">
                <Tx s={x.intro} />
              </div>
              {x.parts.map((p, j) => (
                <div className="q" key={j}>
                  {j + 1}) <Tx s={p.q} />
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
      <div className="eo">=============== انتهت الأسئلة ===============</div>
    </article>
  );
}
