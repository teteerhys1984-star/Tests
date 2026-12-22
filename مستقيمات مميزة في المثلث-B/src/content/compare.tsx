import { useState } from "react";
import { r, M } from "../components/KMath";
import { P, Li, H2, Card, Callout, Fig, Chip, type TabDef, KIND, KINDS, type Kind } from "../components/ui";
import { TriangleLab, KindFigure } from "../components/TriangleLab";
import { DecisionTool, DetectiveGame } from "../components/labs";
import { STD } from "../lib/std";
import { R } from "../components/KMath";

const MEMO: Record<Kind, { phrase: string; def: string; cond: string[] }> = {
  perp: { phrase: "«عمود في المنتصف»", def: "المستقيم العمودي على الضلع في منتصفه", cond: ["عمودي على الضلع", "يمرّ بمنتصف الضلع"] },
  alt: { phrase: "«من الرأس عموديًّا»", def: "المستقيم المارّ برأس والعمودي على الضلع المقابل", cond: ["يمرّ برأس", "عمودي على الضلع المقابل"] },
  med: { phrase: "«من الرأس إلى المنتصف»", def: "المستقيم المارّ برأس ومنتصف الضلع المقابل", cond: ["يمرّ برأس", "يمرّ بمنتصف الضلع المقابل"] },
  bis: { phrase: "«من الرأس نصفين»", def: "المستقيم المارّ برأس ويقسم زاويته إلى زاويتين متساويتين", cond: ["يمرّ برأس", "يقسم الزاوية إلى نصفين"] },
};

const ROWS: { head: string; cells: [string, string, string, string]; math?: boolean }[] = [
  { head: "التعريف", cells: ["العمودي على الضلع في منتصفه", "المارّ برأس والعمودي على الضلع المقابل", "المارّ برأس وبمنتصف الضلع المقابل", "المارّ برأس والذي يقسم زاويته نصفين"] },
  { head: "هل يمرّ بالرأس؟", cells: ["❌ ليس بالضرورة", "✅ دائمًا", "✅ دائمًا", "✅ دائمًا"] },
  { head: "هل هو عمودي على الضلع؟", cells: ["✅ دائمًا", "✅ دائمًا", "❌ ليس بالضرورة", "❌ ليس بالضرورة"] },
  { head: "هل يمرّ بمنتصف الضلع؟", cells: ["✅ دائمًا", "❌ ليس بالضرورة", "✅ دائمًا", "❌ ليس بالضرورة"] },
  { head: "ماذا ينصّف؟", cells: ["الضلع (يمرّ بمنتصفه)", "لا ينصّف شيئًا", "الضلع، ويقسم المساحة نصفين", "الزاوية"] },
  { head: "علامة الرسم", cells: ["مربّع قائمة + خطّان متساويان على جزأَي الضلع", "مربّع قائمة عند القدم", "خطّان متساويان على جزأَي الضلع", "قوسان متماثلان في زاويتين"] },
  { head: "عددها في المثلث", cells: ["3 (لكل ضلع)", "3 (لكل رأس)", "3 (لكل رأس)", "3 (لكل زاوية)"] },
  { head: "نقطة التلاقي", cells: ["O", "H", "G", "I"], math: true },
  { head: "اسم النقطة", cells: ["مركز الدائرة المحيطة", "مركز التعامد", "مركز الثقل", "مركز الدائرة الداخلة"] },
  { head: "موقع النقطة", cells: ["حاد: داخل · منفرج: خارج · قائم: منتصف الوتر", "حاد: داخل · منفرج: خارج · قائم: رأس القائمة", "داخل المثلث دائمًا", "داخل المثلث دائمًا"] },
  { head: "الخاصة المميّزة للنقطة", cells: [r`$OA=OB=OC$`, "ارتفاعان يكفيان لتحديدها", r`$AG=\dfrac{2}{3}AA'$`, "متساوية البُعد عن الأضلاع الثلاثة"], math: true },
  { head: "الدائرة المرتبطة", cells: ["المحيطة (تمرّ بالرؤوس)", "—", "—", "الداخلة (تمسّ الأضلاع)"] },
  { head: "أداة رسمها", cells: ["فرجار ومسطرة", "مثلث الرسم (القائمة)", "مسطرة (تعيين المنتصف)", "فرجار ومسطرة"] },
  { head: "الاستعمال الشائع", cells: ["نقطة متساوية البُعد عن 3 مواقع", "حساب المساحة", "مركز التوازن", "أكبر دائرة داخل المثلث"] },
];

function Table() {
  const [hi, setHi] = useState<Kind | null>(null);
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-slate-500">سلّط الضوء على:</span>
        {KINDS.map((k) => (
          <button key={k} onClick={() => setHi(hi === k ? null : k)} className="rounded-full border px-3 py-1 text-sm font-bold transition-all hover:-translate-y-0.5" style={hi === k ? { background: KIND[k].color, color: "#fff", borderColor: KIND[k].color } : { background: "#fff", color: KIND[k].dark, borderColor: KIND[k].color + "66" }}>
            {KIND[k].short}
          </button>
        ))}
      </div>
      <div className="scroll-x rounded-3xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[820px] border-collapse text-center text-[0.95rem]">
          <thead>
            <tr>
              <th className="sticky right-0 z-10 bg-[#243049] p-3 text-white">وجه المقارنة</th>
              {KINDS.map((k) => (
                <th key={k} className="p-3 text-white transition-opacity" style={{ background: KIND[k].color, opacity: hi && hi !== k ? 0.35 : 1 }}>
                  {KIND[k].name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row, ri) => (
              <tr key={ri} className="border-t border-slate-100 hover:bg-slate-50/70">
                <th className="sticky right-0 z-10 bg-[#f1f4fa] p-3 text-right font-bold text-[#243049]">{row.head}</th>
                {row.cells.map((c, ci) => {
                  const k = KINDS[ci];
                  return (
                    <td key={ci} className="p-3 leading-7 transition-all" style={{ background: hi === k ? KIND[k].soft : undefined, opacity: hi && hi !== k ? 0.35 : 1, fontWeight: row.math ? 600 : 400, fontSize: ri === 7 ? "1.3rem" : undefined, color: ri === 7 ? KIND[k].dark : undefined }}>
                      {row.math ? <R t={ri === 7 ? `$${c}$` : c} /> : c}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Matrix() {
  const props = ["يمرّ برأس", "عمودي على الضلع", "يمرّ بمنتصف الضلع", "ينصّف الزاوية"];
  // 2 = defining, 1 = sometimes, 0 = no/not required
  const m: Record<Kind, number[]> = { perp: [1, 2, 2, 0], alt: [2, 2, 1, 0], med: [2, 1, 2, 0], bis: [2, 1, 1, 2] };
  return (
    <div className="scroll-x rounded-3xl border border-slate-200 bg-white">
      <table className="w-full min-w-[560px] text-center">
        <thead>
          <tr className="text-sm text-slate-500">
            <th className="p-3"></th>
            {props.map((p) => <th key={p} className="p-3">{p}</th>)}
          </tr>
        </thead>
        <tbody>
          {KINDS.map((k) => (
            <tr key={k} className="border-t border-slate-100">
              <th className="p-3 text-right font-bold" style={{ color: KIND[k].dark }}>{KIND[k].name}</th>
              {m[k].map((v, i) => (
                <td key={i} className="p-3">
                  {v === 2 && <span className="inline-flex h-9 w-9 items-center justify-center rounded-full text-lg font-bold text-white" style={{ background: KIND[k].color }}>✓</span>}
                  {v === 1 && <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-lg text-slate-400" title="ليس بالضرورة">؟</span>}
                  {v === 0 && <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-50 text-lg text-slate-300">✗</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex flex-wrap gap-4 border-t border-slate-100 p-3 text-sm text-slate-500">
        <span>✓ شرط في التعريف</span>
        <span>؟ قد يتحقق وقد لا يتحقق (حسب المثلث)</span>
        <span>✗ لا علاقة له بالتعريف</span>
      </div>
    </div>
  );
}

const MISTAKES: { w: string; r: string; k: Kind }[] = [
  { w: "الارتفاع يمرّ دائمًا بمنتصف الضلع.", r: "لا! هذا للمتوسط. الارتفاع عمودي فقط، ولا يمرّ بالمنتصف إلا في المثلث المتساوي الساقين (من رأسه).", k: "alt" },
  { w: "المتوسط عمودي على الضلع.", r: "لا! المتوسط يمرّ بالمنتصف وقد يميل. يتعامد فقط عند التساوي في الساقين.", k: "med" },
  { w: "منصّف الزاوية يقسم الضلع المقابل إلى نصفين.", r: "لا! المنصّف يقسم الزاوية. أما الضلع فيقسمه بنسبة الضلعين المجاورين: BD/DC = AB/AC.", k: "bis" },
  { w: "محور الضلع يمرّ دائمًا بالرأس المقابل.", r: "لا! يمرّ بالرأس المقابل فقط إذا كان المثلث متساوي الساقين رأسه ذلك الرأس.", k: "perp" },
  { w: "الارتفاع دائمًا داخل المثلث.", r: "لا! في المثلث المنفرج يقع ارتفاعان خارجه، ومركز التعامد H خارج المثلث.", k: "alt" },
  { w: "مركز الدائرة المحيطة دائمًا داخل المثلث.", r: "لا! يكون خارجه إن وُجدت زاوية منفرجة، وعلى منتصف الوتر في القائم.", k: "perp" },
  { w: "G و I يمكن أن يقعا خارج المثلث.", r: "لا! مركز الثقل G ومركز الدائرة الداخلة I داخل المثلث دائمًا.", k: "med" },
  { w: "المحور والمنصّف كلمتان لمعنى واحد.", r: "لا! المحور للقطعة (ضلع) ومرتبط بـ«المنتصف والعمود»، والمنصّف للزاوية ومرتبط بـ«تساوي الزاويتين».", k: "bis" },
];

export const compare: TabDef[] = [
  {
    id: "c-cards",
    label: "البطاقات الأربع",
    icon: "🃏",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent="#243049" sub="كل خط له هويّة لونية ثابتة طوال المنصّة">الخطوط الأربعة وجهًا لوجه</H2>
          <div className="grid gap-4 md:grid-cols-2">
            {KINDS.map((k) => (
              <div key={k} className="overflow-hidden rounded-3xl border-2 bg-white shadow-sm" style={{ borderColor: KIND[k].color + "66" }}>
                <div className="flex items-center justify-between px-5 py-3 text-white" style={{ background: KIND[k].color }}>
                  <div className="text-xl font-bold">{KIND[k].name}</div>
                  <div className="text-sm opacity-90">{MEMO[k].phrase}</div>
                </div>
                <div className="p-3" dir="ltr">
                  <KindFigure t={STD} kind={k} i={0} w={380} h={250} />
                </div>
                <div className="space-y-2 px-5 pb-5" dir="rtl">
                  <p className="font-semibold text-[#243049]">{MEMO[k].def}</p>
                  <div className="flex flex-wrap gap-2">
                    {MEMO[k].cond.map((c) => (
                      <Chip key={c} color={KIND[k].color}>✓ {c}</Chip>
                    ))}
                  </div>
                  <div className="text-sm text-slate-500">نقطة التلاقي: <b style={{ color: KIND[k].dark }}>{KIND[k].pt}</b> — {KIND[k].ptName}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Callout type="tip" title="قاعدة العُشرين ثانية">
          <P>{r`لكل خط **شرطان**. اسأل نفسك أربعة أسئلة فقط: هل يمرّ برأس؟ هل هو عمودي؟ هل يمرّ بالمنتصف؟ هل ينصّف الزاوية؟ — الإجابات تحدّد اسمه فورًا.`}</P>
        </Callout>
      </div>
    ),
  },
  {
    id: "c-table",
    label: "جدول المقارنة الشامل",
    icon: "📊",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent="#243049" sub="مرّر أفقيًّا على الهاتف · اضغط اسم خط لتسليط الضوء عليه">المقارنة الكاملة في جدول واحد</H2>
          <Table />
        </Card>
      </div>
    ),
  },
  {
    id: "c-decide",
    label: "كيف أميّز؟",
    icon: "🧩",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent="#243049" sub="مصفوفة التمييز">أربع صفات ← أربعة خطوط</H2>
          <Matrix />
        </Card>
        <Card>
          <H2 accent="#243049">🛠 أداة التمييز التفاعلية</H2>
          <DecisionTool />
        </Card>
      </div>
    ),
  },
  {
    id: "c-centers",
    label: "نقاط التلاقي الأربع",
    icon: "🎯",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent="#243049" sub="شغّل الخطوط الأربعة معًا، وحرّك الرؤوس">O و H و G و I في مختبر واحد</H2>
          <TriangleLab euler initial={["perp", "alt", "med", "bis"]} presets={["acute", "obtuse", "right", "isosceles", "equilateral"]} />
        </Card>
        <Callout type="enrich" title="مستقيم أويلر — اكتشاف مذهل" color="#0f172a">
          <P>{r`فعّل «مستقيم أويلر» في المختبر: النقاط $O$ و $G$ و $H$ تقع **دائمًا على استقامة واحدة** (في أي مثلث غير متساوي الأضلاع)، و $G$ تقسم $[OH]$ بحيث:`}</P>
          <M block t={r`HG=2\times GO\qquad\text{,}\qquad GO=\dfrac{1}{3}\,OH`} />
          <P>{r`أمّا $I$ فلا تقع على هذا المستقيم عمومًا (إلا في المثلث المتساوي الساقين).`}</P>
        </Callout>
      </div>
    ),
  },
  {
    id: "c-special",
    label: "متى تتطابق الخطوط؟",
    icon: "🪞",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent="#243049" sub="حين يكون المثلث خاصًّا تندمج الخطوط وتتساقط الفروق">الحالات الخاصة</H2>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl bg-[#eef3fb] p-4">
              <div className="text-lg font-bold text-[#2f6fcb]"><R t="متساوي الساقين ($AB=AC$)" /></div>
              <P>{r`الخط الصادر من الرأس $A$ هو **في آنٍ واحد**: ارتفاع + متوسط + منصّف زاوية $A$ + محور القاعدة $[BC]$ . أربعة أسماء لخط واحد، وهو محور تناظر المثلث.`}</P>
            </div>
            <div className="rounded-2xl bg-[#f1ecfb] p-4">
              <div className="text-lg font-bold text-[#7b6bd6]">متساوي الأضلاع</div>
              <P>{r`الخطوط الاثنا عشر (3 × 4) تتحوّل إلى **ثلاثة خطوط فقط**، والنقاط الأربع $O=H=G=I$ تنطبق في المركز، و $R=2r$ .`}</P>
            </div>
            <div className="rounded-2xl bg-[#fbeee9] p-4">
              <div className="text-lg font-bold text-[#e0664a]"><R t="قائم في $A$" /></div>
              <P>{r`$H=A$ (الارتفاعان من $B$ و $C$ هما الضلعان). و $O$ منتصف الوتر $[BC]$ ، وبالتالي $AM=\dfrac{BC}{2}$ حيث $M$ منتصف الوتر.`}</P>
            </div>
          </div>
        </Card>
        <Card>
          <H2 accent="#243049">🔬 جرّب الحالات (شغّل كل الخطوط)</H2>
          <TriangleLab euler presets={["isosceles", "equilateral", "right", "acute"]} init="isosceles" />
        </Card>
        <Callout type="prop" title="القاعدة العكسية" color="#2f6fcb">
          <P>{r`إذا انطبق **المتوسط** و**الارتفاع** المرسومان من رأس واحد، فالمثلث **متساوي الساقين** رأسه ذلك الرأس. وإذا انطبق المنصّف على أحدهما فالنتيجة نفسها.`}</P>
        </Callout>
      </div>
    ),
  },
  {
    id: "c-game",
    label: "لعبة المحقّق",
    icon: "🕵️",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent="#7b6bd6" sub="ثماني جولات — مثلثات عشوائية في كل مرّة">اكتشف نوع الخط من علاماته</H2>
          <DetectiveGame />
        </Card>
      </div>
    ),
  },
  {
    id: "c-mistakes",
    label: "أخطاء شائعة",
    icon: "⚠️",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent="#d4503a" sub="ثمانية فخاخ يقع فيها الطلاب — لا تقع فيها!">صحّح المفهوم</H2>
          <div className="grid gap-3 md:grid-cols-2">
            {MISTAKES.map((m, i) => (
              <div key={i} className="rounded-2xl border bg-white p-4" style={{ borderColor: KIND[m.k].color + "55" }}>
                <div className="mb-1 flex items-center gap-2 font-bold text-rose-600"><span>✗</span>{m.w}</div>
                <div className="flex gap-2 text-[#2c3752]"><span className="font-bold" style={{ color: KIND[m.k].color }}>✓</span><span><R t={m.r.replace("BD/DC = AB/AC", "$\\dfrac{BD}{DC}=\\dfrac{AB}{AC}$")} /></span></div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    ),
  },
  {
    id: "c-summary",
    label: "الخلاصة النهائية",
    icon: "🏁",
    node: (
      <div className="space-y-4">
        <Card>
          <H2 accent="#243049" sub="ورقة المراجعة الأخيرة قبل المسائل العشر">الوحدة في صفحة واحدة</H2>
          <div className="grid gap-3 md:grid-cols-2">
            {KINDS.map((k) => (
              <div key={k} className="rounded-3xl p-5" style={{ background: KIND[k].soft, border: `2px solid ${KIND[k].color}44` }}>
                <div className="mb-2 flex items-center gap-2 text-xl font-bold" style={{ color: KIND[k].dark }}>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full text-white" style={{ background: KIND[k].color }}>{KIND[k].pt}</span>
                  {KIND[k].name}
                </div>
                <ul className="list-disc space-y-1 pr-5">
                  {k === "perp" && (<>
                    <Li>{r`عمودي على الضلع في منتصفه.`}</Li>
                    <Li>{r`$M\in(d)\iff MB=MC$ .`}</Li>
                    <Li>{r`المحاور الثلاثة تلتقي في $O$ حيث $OA=OB=OC$ .`}</Li>
                    <Li>{r`$O$ : داخل (حاد) · خارج (منفرج) · منتصف الوتر (قائم).`}</Li>
                  </>)}
                  {k === "alt" && (<>
                    <Li>{r`من رأس، عمودي على الضلع المقابل.`}</Li>
                    <Li>{r`$S=\dfrac{\text{base}\times\text{height}}{2}$ .`}</Li>
                    <Li>{r`الارتفاعات الثلاثة تلتقي في $H$ (مركز التعامد).`}</Li>
                    <Li>{r`$H$ : داخل (حاد) · خارج (منفرج) · رأس القائمة (قائم).`}</Li>
                  </>)}
                  {k === "med" && (<>
                    <Li>{r`من رأس إلى منتصف الضلع المقابل.`}</Li>
                    <Li>{r`المتوسطات الثلاثة تلتقي في $G$ (مركز الثقل) داخل المثلث.`}</Li>
                    <Li>{r`$AG=\dfrac{2}{3}AA'$ ، $GA'=\dfrac{1}{3}AA'$ .`}</Li>
                    <Li>{r`تقسم المثلث إلى 6 مثلثات متساوية المساحة.`}</Li>
                  </>)}
                  {k === "bis" && (<>
                    <Li>{r`من رأس، تقسم الزاوية إلى زاويتين متساويتين.`}</Li>
                    <Li>{r`نقاطه متساوية البُعد عن ضلعَي الزاوية.`}</Li>
                    <Li>{r`المنصّفات الثلاثة تلتقي في $I$ داخل المثلث، مركز الدائرة الداخلة.`}</Li>
                    <Li>{r`$\widehat{BIC}=90^\circ+\dfrac{\widehat{A}}{2}$ .`}</Li>
                  </>)}
                </ul>
              </div>
            ))}
          </div>
          <Callout type="enrich" title="سلسلة الذاكرة النهائية">
            <P>{r`**محور** ← «منتصف + عمود» · **ارتفاع** ← «رأس + عمود» · **متوسط** ← «رأس + منتصف» · **منصّف** ← «رأس + نصف الزاوية».`}</P>
          </Callout>
          <Fig caption="جاهز للتحدّي؟ انتقل إلى تبويب «المسائل العشر» في الأعلى.">
            <div className="p-3 text-center text-4xl">🚀</div>
          </Fig>
        </Card>
      </div>
    ),
  },
];
