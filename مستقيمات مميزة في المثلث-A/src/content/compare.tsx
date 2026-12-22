import { useState, type ReactNode } from "react";
import { ArrowDown, RotateCcw, Trophy } from "lucide-react";
import { Fig, type Item } from "@/components/Scene";
import { Tx, MB, r, amWrap } from "@/components/Math";
import { Btn, Callout, FigCard, H, K, P } from "@/components/ui";
import { TriangleLab } from "@/components/labs";
import { CARDS, Grid, IdCard, Legend4, fourLinesItems } from "@/content/shared";
import type { Section } from "@/content/types";
import { ACUTE, OBTUSE, RIGHT, altKit, axisKit, bisKit, medKit, triItems, type Kind } from "@/lib/kits";

const ORDER: Kind[] = ["axis", "alt", "med", "bis"];

/* ---------------------------------------------------------------- */
function CardsTab() {
  const pairs: { a: Kind; b: Kind; same: string; diff: string }[] = [
    { a: "axis", b: "alt", same: "كلاهما **عمودي** على ضلع.", diff: "المحور يمرّ بـ **منتصف** الضلع، والارتفاع يمرّ بـ **الرأس** المقابل. (ولذلك يتوازيان إذا كانا على الضلع نفسه).",},
    { a: "axis", b: "med", same: "كلاهما يمرّ بـ **منتصف** ضلع.", diff: "المحور **عمودي** ولا يهمّه الرأس، والمتوسط يصل **الرأس** ولا يلزم أن يكون عمودياً." },
    { a: "alt", b: "med", same: "كلاهما يخرج من **رأس** المثلث.", diff: "الارتفاع ينتهي بـ **زاوية قائمة** على الضلع المقابل، والمتوسط ينتهي عند **منتصفه**." },
    { a: "alt", b: "bis", same: "كلاهما يخرج من **رأس**.", diff: "الارتفاع يعامد **الضلع** المقابل، والمنصِّف يقسم **الزاوية** نصفين." },
    { a: "med", b: "bis", same: "كلاهما يخرج من **رأس** ويدخل المثلث دائماً.", diff: "المتوسط يقسم **الضلع** المقابل نصفين، والمنصِّف يقسم **الزاوية** نصفين." },
    { a: "axis", b: "bis", same: "كلاهما يتعلّق بـ «تساوي بُعدين».", diff: "المحور يساوي بين بُعدَي نقطة عن **نقطتين**، والمنصِّف عن **مستقيمين**." },
  ];
  return (
    <div className="space-y-6">
      <P>
        أربعة مستقيمات في مثلث واحد. أمامك الآن **كلها معاً** على المثلث نفسه (الضلع $[BC]$ والرأس $A$): هل تتعرّف على كل لون؟
      </P>
      <div className="grid items-center gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="rounded-3xl border border-line bg-white p-3 shadow-soft">
          <Fig items={fourLinesItems()} w={500} maxH={400} alt="أربعة مستقيمات مختلفة في المثلث: المحور والارتفاع والمتوسط والمنصف" grow={1.2} />
          <Legend4 />
        </div>
        <div className="space-y-3">
          {[
            ["axis", "من $M$ منتصف $[BC]$ — عمودي على $[BC]$ (لا يمرّ بالرأس)."],
            ["alt", "من $A$ إلى $H$ — عمودي على $[BC]$."],
            ["med", "من $A$ إلى $M$ منتصف $[BC]$."],
            ["bis", "من $A$ إلى $D$ — يقسم $\\widehat{A}$ نصفين."],
          ].map(([k, t]) => (
            <div key={k} className={`flex items-start gap-3 rounded-2xl border border-transparent p-3 ${K[k as Kind].soft}`}>
              <span className={`mt-1 h-3 w-3 shrink-0 rounded-full ${K[k as Kind].bg}`} />
              <div>
                <span className={`font-bold ${K[k as Kind].dark}`}>{K[k as Kind].name}: </span>
                <span className="text-ink-2">
                  <Tx>{t}</Tx>
                </span>
              </div>
            </div>
          ))}
          <Callout kind="enrich" title="ملاحظة جميلة">
            <P>
              في المثلث غير المتساوي الساقين، تأتي نقطة تقاطع **المنصِّف** مع $[BC]$ دائماً **بين** قدم الارتفاع ومنتصف الضلع: النقاط $H$ ثم $D$ ثم $M$ (انظر الشكل!).
            </P>
          </Callout>
        </div>
      </div>

      <H sub="هويّة كل مستقيم في بطاقة">البطاقات الأربع</H>
      <Grid cols={4}>
        {CARDS.map((c) => (
          <IdCard key={c.kind} c={c} compact />
        ))}
      </Grid>

      <H sub="ما الذي يجمع كل اثنين وما الذي يفرّقهما؟">المقارنة الثنائية</H>
      <div className="grid gap-4 md:grid-cols-2">
        {pairs.map((p) => (
          <div key={p.a + p.b} className="overflow-hidden rounded-3xl border border-line bg-white shadow-soft">
            <div className="flex items-center justify-center gap-3 bg-paper-2/70 p-3">
              <span className={`rounded-full px-4 py-1 font-bold text-white ${K[p.a].bg}`}>{K[p.a].name}</span>
              <span className="text-xl font-bold text-muted">⇄</span>
              <span className={`rounded-full px-4 py-1 font-bold text-white ${K[p.b].bg}`}>{K[p.b].name}</span>
            </div>
            <div className="space-y-2 p-4 text-[0.97rem] leading-8">
              <p>
                <b className="text-med-dark">يجمعهما: </b>
                <Tx>{p.same}</Tx>
              </p>
              <p>
                <b className="text-alt-dark">يفرّقهما: </b>
                <Tx>{p.diff}</Tx>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function TableTab() {
  const rows: { label: string; v: [string, string, string, string]; hl?: boolean }[] = [
    { label: "الشعار", v: ["منتصف + عمود", "رأس + عمود", "رأس + منتصف", "رأس + نصف الزاوية"], hl: true },
    { label: "التعريف", v: ["المستقيم العمودي على الضلع والمارّ بمنتصفه", "المستقيم المارّ بالرأس والعمودي على الضلع المقابل", "المستقيم المارّ بالرأس وبمنتصف الضلع المقابل", "المستقيم المارّ بالرأس ويقسم زاويته إلى زاويتين متساويتين"] },
    { label: "يتعلّق بـ", v: ["ضلع", "رأس + ضلع مقابل", "رأس + ضلع مقابل", "زاوية (رأس)"] },
    { label: "يمرّ بالرأس؟", v: ["لا (في الحالة العامة)", "نعم", "نعم", "نعم"] },
    { label: "يمرّ بمنتصف ضلع؟", v: ["نعم (منتصف الضلع نفسه)", "لا (في الحالة العامة)", "نعم (منتصف الضلع المقابل)", "لا (في الحالة العامة)"] },
    { label: "عمودي على ضلع؟", v: ["نعم", "نعم", "لا (في الحالة العامة)", "لا (في الحالة العامة)"] },
    { label: "يقسم الزاوية نصفين؟", v: ["لا", "لا", "لا", "نعم"] },
    { label: "عدده في المثلث", v: ["$3$", "$3$", "$3$", "$3$"] },
    { label: "نقطة التلاقي", v: ["$O$", "$H$", "$G$", "$I$"], hl: true },
    { label: "اسمها", v: ["مركز الدائرة المحيطة", "مركز التعامد", "مركز الثقل", "مركز الدائرة الماسّة"] },
    { label: "موضعها", v: ["حاد: داخل · قائم: منتصف الوتر · منفرج: خارج", "حاد: داخل · قائم: رأس القائمة · منفرج: خارج", "داخل المثلث دائماً", "داخل المثلث دائماً"] },
    { label: "الخاصّة المميّزة", v: ["$OA = OB = OC$", "ارتفاعات $ABC$ هي محاور مثلث أكبر", "$AG = \\dfrac{2}{3}\\,AA'$", "بُعد $I$ عن الأضلاع الثلاثة متساوٍ"] },
    { label: "الدائرة المرتبطة", v: ["المارّة بالرؤوس $(O, R)$", "—", "—", "الماسّة للأضلاع $(I, r)$"] },
    { label: "يكفي رسم…", v: ["محورين", "ارتفاعين", "متوسطين", "منصِّفين"] },
    { label: "الأداة الأنسب", v: ["الفرجار (أو مسطرة + كوس)", "الكوس", "المسطرة (إيجاد المنتصف)", "الفرجار أو المنقلة"] },
    { label: "في المثلث المتساوي الساقين $AB=AC$", v: ["محور $[BC]$ ينطبق على الثلاثة", "الارتفاع من $A$ ينطبق", "المتوسط من $A$ ينطبق", "المنصِّف من $A$ ينطبق"] },
  ];
  return (
    <div className="space-y-5">
      <P>
        الجدول الشامل: اقرأه عمودياً لتعرف كل مستقيم، وأفقياً لتقارن بينها في كل صفة.
      </P>
      <div className="overflow-x-auto rounded-3xl border border-line bg-white shadow-soft">
        <table className="w-full min-w-[820px] text-[0.95rem]">
          <thead>
            <tr>
              <th className="sticky start-0 z-10 w-36 bg-paper-2 p-3 text-start font-semibold text-ink-2">الصفة</th>
              {ORDER.map((k) => (
                <th key={k} className={`p-3 text-center text-lg font-bold text-white ${K[k].bg}`}>
                  {K[k].name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className={`border-t border-line ${row.hl ? "bg-paper/80 font-semibold" : "even:bg-paper/50"}`}>
                <th className="sticky start-0 z-10 bg-paper-2/90 p-3 text-start font-semibold text-ink-2">
                  <Tx>{row.label}</Tx>
                </th>
                {row.v.map((c, i) => (
                  <td key={i} className="border-s border-line p-3 text-center align-middle leading-7">
                    <Tx>{c}</Tx>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Callout kind="tip" title="طريقة الحفظ: لعبة الكلمات الأربع">
        <div className="grid gap-2 text-center sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["axis", "المحور", "منتصف + عمود"],
            ["alt", "الارتفاع", "رأس + عمود"],
            ["med", "المتوسط", "رأس + منتصف"],
            ["bis", "المنصِّف", "رأس + نصف زاوية"],
          ].map(([k, n, m]) => (
            <div key={k} className={`rounded-2xl p-3 ${K[k as Kind].soft}`}>
              <div className={`text-lg font-bold ${K[k as Kind].dark}`}>{n}</div>
              <div className="text-ink-2">{m}</div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-center text-sm text-muted">
          ثلاثة منها تحتوي «رأس» وواحد فقط لا يحتويها: **المحور** هو الوحيد الذي لا يبدأ من رأس.
        </p>
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function LabTab() {
  return (
    <div className="space-y-5">
      <P>
        هنا مثلث واحد وأربعة مستقيمات. شغّل ما تشاء وأطفئ ما تشاء، واسحب الرؤوس، وراقب **أين تقع نقاط التلاقي الأربع** $O$ و$H$ و$G$ و$I$ في كل نوع من المثلثات.
      </P>
      <TriangleLab mode="all" presets={["acute", "right", "obtuse", "isos", "equi"]} hint="فعّل أو عطّل كل مستقيم من الأزرار، ثم اسحب الرؤوس $A$ و$B$ و$C$." />
      <div className="grid gap-4 md:grid-cols-2">
        <Callout kind="tip" title="جرّب هذه الأسئلة">
          <ol className="list-decimal space-y-2 ps-6 leading-9">
            <li>اختر «قائم في A». أين $H$؟ وأين $O$؟</li>
            <li>اختر «منفرج في A». أيّ النقاط الأربع تخرج من المثلث؟</li>
            <li>أيّ نقطتين تبقيان **داخل** المثلث دائماً؟</li>
            <li>اختر «متساوي الأضلاع». ماذا تلاحظ؟</li>
          </ol>
        </Callout>
        <Callout kind="note" title="أجوبة سريعة للمعلّم والطالب المتفوّق">
          <ol className="list-decimal space-y-2 ps-6 leading-9">
            <li>$H = A$ و$O$ منتصف $[BC]$.</li>
            <li>$O$ و$H$ (المحاور والارتفاعات).</li>
            <li>$G$ و$I$ (المتوسطات والمنصِّفات).</li>
            <li>النقاط الأربع تنطبق على نقطة واحدة!</li>
          </ol>
        </Callout>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function Node({ children, kind, wide }: { children: ReactNode; kind?: Kind; wide?: boolean }) {
  const cls = kind ? `${K[kind].bg} text-white shadow-md` : "border border-line bg-white text-ink shadow-soft";
  return <div className={`rounded-2xl px-4 py-3 text-center font-semibold leading-8 ${cls} ${wide ? "w-full" : ""}`}>{children}</div>;
}

function TreeTab() {
  const mistakes: [string, string][] = [
    ["«المتوسط عمودي على الضلع.»", "خطأ. المتوسط يمرّ بالمنتصف فقط؛ يكون عمودياً إذا كان المثلث متساوي الساقين في ذلك الرأس."],
    ["«المحور يمرّ بالرأس المقابل.»", "ليس دائماً. يمرّ به فقط إذا كان $AB = AC$. المحور يهتمّ بالضلع لا بالرأس."],
    ["«المنصِّف يمرّ بمنتصف الضلع المقابل.»", "ليس دائماً. يقسم **الزاوية** لا الضلع (انظر $H, D, M$)."],
    ["«الارتفاع دائماً داخل المثلث.»", "خطأ. في المثلث المنفرج يقع قدمه على امتداد الضلع، وتقع $H$ خارج المثلث."],
    ["«مركز الدائرة المحيطة داخل المثلث دائماً.»", "خطأ. هو داخل في الحاد، ومنتصف الوتر في القائم، وخارج في المنفرج."],
    ["«نحتاج ثلاثة محاور لإيجاد مركز الدائرة المحيطة.»", "يكفي محوران؛ الثالث يمرّ بنقطة تقاطعهما."],
    ["«ارتفاع = قطعة فقط داخل المثلث.»", "الارتفاع مستقيم؛ وأحياناً نسمّي القطعة $[AP]$ ارتفاعاً. في المنفرج نمدّ الأضلاع لنرسمه."],
    ["«المتوسطات تقسم نفسها نصفين عند $G$.»", "خطأ. تتقاطع عند $G$ بنسبة $2:1$ — **الثلثان** من جهة الرأس."],
  ];
  return (
    <div className="space-y-6">
      <P>
        رأيت الفروق، فكيف نتعرّف على مستقيم مرسوم في شكل ما؟ اسأل نفسك **سؤالين** فقط:
      </P>
      <div className="mx-auto max-w-3xl rounded-[2rem] border border-line bg-white p-5 shadow-soft md:p-8">
        <Node wide>
          ① هل يمرّ المستقيم بأحد <b>رؤوس</b> المثلث؟
        </Node>
        <div className="mt-3 grid gap-4 md:grid-cols-[1fr_2fr]">
          <div className="flex flex-col items-center gap-2">
            <span className="rounded-full bg-alt-soft px-3 py-0.5 text-sm font-bold text-alt-dark">لا</span>
            <ArrowDown className="text-muted" />
            <Node kind="axis" wide>
              المحور
              <div className="text-sm font-normal opacity-90">منتصف ضلع + عمودي عليه</div>
            </Node>
          </div>
          <div className="flex flex-col items-center gap-2">
            <span className="rounded-full bg-med-soft px-3 py-0.5 text-sm font-bold text-med-dark">نعم</span>
            <ArrowDown className="text-muted" />
            <Node wide>② ماذا يفعل المستقيم؟</Node>
            <ArrowDown className="text-muted" />
            <div className="grid w-full gap-2 sm:grid-cols-3">
              <div className="text-center">
                <div className="mb-1 text-sm text-muted">يعامد الضلع المقابل</div>
                <Node kind="alt" wide>
                  الارتفاع
                </Node>
              </div>
              <div className="text-center">
                <div className="mb-1 text-sm text-muted">يمرّ بمنتصف الضلع المقابل</div>
                <Node kind="med" wide>
                  المتوسط
                </Node>
              </div>
              <div className="text-center">
                <div className="mb-1 text-sm text-muted">يقسم زاوية الرأس نصفين</div>
                <Node kind="bis" wide>
                  المنصِّف
                </Node>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Callout kind="note" title="الحالة الاستثنائية">
        <P>
          في المثلث المتساوي الساقين قد يكون المستقيم الواحد **أكثر من واحد** من الأربعة معاً (مثل المحور والارتفاع والمتوسط والمنصِّف)؛ لذلك نتحقّق من العلامات الموجودة على الشكل ولا نعتمد على المظهر وحده.
        </P>
      </Callout>

      <H kind="alt" sub="كل عبارة منها وقع فيها طلاب كثيرون">أخطاء شائعة… وتصحيحها</H>
      <div className="grid gap-3 md:grid-cols-2">
        {mistakes.map(([w, c]) => (
          <div key={w} className="rounded-2xl border border-line bg-white p-4 shadow-soft">
            <div className="mb-1 flex items-start gap-2 text-alt-dark">
              <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-alt-soft text-sm">✗</span>
              <span className="font-semibold">
                <Tx>{w}</Tx>
              </span>
            </div>
            <div className="flex items-start gap-2 text-med-dark">
              <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-med-soft text-sm">✓</span>
              <span className="leading-8 text-ink-2">
                <Tx>{c}</Tx>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
function SpecialTab() {
  const iso = ISO_FIG();
  return (
    <div className="space-y-5">
      <Callout kind="prop" title="المثلث المتساوي الساقين: أربعة في واحد">
        <P>
          إذا كان $AB = AC$ فالنقطة $A$ على محور $[BC]$. وبالتالي المستقيم $(AM)$ حيث $M$ منتصف $[BC]$ هو **المحور** و**الارتفاع** و**المتوسط** و**المنصِّف** في آنٍ واحد. (اسمه «محور تناظر المثلث».)
        </P>
      </Callout>
      <div className="grid items-center gap-5 md:grid-cols-2">
        <FigCard items={iso} w={380} maxH={320} alt="مثلث متساوي الساقين تنطبق فيه المستقيمات الأربعة على المستقيم AM" caption="مستقيم واحد يحمل أربع هويّات!" />
        <ul className="list-disc space-y-2 ps-6 leading-9 text-ink-2">
          <li>**المتساوي الأضلاع:** كل ضلع وكل زاوية تحقّق ذلك؛ فالمحاور = الارتفاعات = المتوسطات = المنصِّفات، و$O = G = H = I$ نقطة واحدة.</li>
          <li>**القائم الزاوية:** $H$ هي رأس القائمة، و$O$ منتصف الوتر، والمتوسط من رأس القائمة يساوي نصف الوتر.</li>
          <li>**المنفرج:** $O$ و$H$ خارج المثلث، أما $G$ و$I$ فداخله دائماً.</li>
        </ul>
      </div>

      <Callout kind="enrich" title="إثراء: خط أويلر (Euler)">
        <P>
          اكتشف الرياضي **أويلر** أنّ ثلاث نقاط من الأربع تقع على استقامة واحدة دائماً: $O$ و$G$ و$H$. وفوق ذلك فإنّ $G$ تقسم القطعة $[OH]$ بنسبة ثابتة:
        </P>
        <MB>{r`HG = 2\,GO \qquad\Longleftrightarrow\qquad \frac{HG}{GO}=2`}</MB>
        <p className="text-center text-sm text-muted">
          (أمّا $I$ فلا تقع على هذا المستقيم عادةً إلا في المثلث المتساوي الساقين.)
        </p>
      </Callout>
      <TriangleLab mode="all" presets={["acute", "right", "obtuse", "isos", "equi"]} init="obtuse" eulerInit hint="خط أويلر المتقطّع يمرّ بـ $O$ و$G$ و$H$. اسحب الرؤوس وراقب النسبة $HG \\div GO$ تبقى $2$ دائماً." />
      <Callout kind="tip" title="في المثلث القائم يصبح خط أويلر… متوسطاً!">
        <P>
          في المثلث القائم في $A$ تكون $H = A$ و$O$ منتصف الوتر $[BC]$، فخط أويلر $(OH)$ هو نفسه المتوسط $(AM)$ المرسوم من رأس القائمة، وتقع $G$ عليه على بُعد ثلثَي المتوسط من $A$.
        </P>
      </Callout>
    </div>
  );
}

function ISO_FIG(): Item[] {
  const T: [[number, number], [number, number], [number, number]] = [
    [0, 6],
    [-4, 0],
    [4, 0],
  ];
  return [
    ...triItems(T, ["A", "B", "C"], { poss: [90, 225, 315] }),
    { t: "seg", a: [0, 6], b: [0, -1.2], c: "#6b5cc9", w: 5, op: 0.5 },
    { t: "seg", a: [0, 6], b: [0, 0], c: "#dd6a4f", w: 3.4, op: 0.9 },
    { t: "seg", a: [0, 6], b: [0, 0], c: "#1f9b89", w: 2.2 },
    { t: "seg", a: [0, 6], b: [0, 0], c: "#d69a1c", w: 1, dash: "2 4" },
    { t: "right", at: [0, 0], d1: [4, 0], d2: [0, 6], c: "#233446" },
    { t: "tick", a: [-4, 0], b: [0, 0], n: 2, c: "#233446" },
    { t: "tick", a: [0, 0], b: [4, 0], n: 2, c: "#233446" },
    { t: "tick", a: [0, 6], b: [-4, 0], n: 1, c: "#233446" },
    { t: "tick", a: [0, 6], b: [4, 0], n: 1, c: "#233446" },
    { t: "arc", at: [0, 6], from: [-4, 0], to: [0, 0], r: 26, c: "#d69a1c", fill: true },
    { t: "arc", at: [0, 6], from: [0, 0], to: [4, 0], r: 26, c: "#d69a1c", fill: true },
    { t: "pt", p: [0, 0], l: "M", c: "#233446", pos: 270 },
  ];
}

/* ---------------------------------------------------------------- */
type Riddle = { fig?: Item[]; q: string; a: Kind; why: string };

function riddles(): Riddle[] {
  return [
    {
      fig: [...triItems(OBTUSE, ["A", "B", "C"], { poss: [90, 225, 315] }), ...altKit(OBTUSE, { from: [1], point: false })],
      q: "المستقيم المرسوم من $B$ في الشكل هو:",
      a: "alt",
      why: "يخرج من **رأس** ويصل إلى امتداد الضلع $[CA]$ بزاوية **قائمة** (المربّع الصغير): إنّه **ارتفاع**، وقدمه خارج الضلع لأنّ $\\widehat{A}$ منفرجة.",
    },
    {
      fig: [...triItems(ACUTE, ["A", "B", "C"]), ...axisKit(ACUTE, { sides: [2], center: false })],
      q: "المستقيم المرسوم على الضلع $[AB]$ هو:",
      a: "axis",
      why: "لا يمرّ بأيّ رأس؛ يمرّ بـ **منتصف** $[AB]$ ويعامده (شرطتان + مربّع قائمة): هو **محور** الضلع.",
    },
    {
      fig: [...triItems(RIGHT, ["A", "B", "C"], { poss: [225, 315, 135] }), ...medKit(RIGHT, { from: [0], point: false, mids: ["M"] })],
      q: "القطعة من الرأس القائم $A$ إلى $M$ هي:",
      a: "med",
      why: "تصل **الرأس** $A$ بـ **منتصف** الضلع المقابل (الشرطتان المتماثلتان)، ولا علامة تعامد: إنّها **متوسط**.",
    },
    {
      fig: [...triItems(ACUTE, ["A", "B", "C"]), ...bisKit(ACUTE, { from: [1], point: false, feet: ["", "D", ""] })],
      q: "المستقيم المرسوم من $B$ هو:",
      a: "bis",
      why: "يخرج من الرأس $B$ ويقسم زاويته إلى زاويتين متساويتين (القوسان المتماثلان): إنّه **منصِّف**.",
    },
    {
      q: "مستقيم يمرّ بالرأس $A$ وينتهي على $(BC)$ بزاوية قائمة، لكنّه لا يمرّ بالضرورة بمنتصف $[BC]$.",
      a: "alt",
      why: "رأس + عمود = **ارتفاع**.",
    },
    {
      q: "كل نقطة عليه تبعد البُعد نفسه عن $B$ وعن $C$.",
      a: "axis",
      why: "هذه هي «العدالة» التي تميّز **المحور** (خاصّة المحور).",
    },
    {
      q: "يمرّ بالرأس $A$ وبمنتصف $[BC]$، وقد لا يكون عمودياً على $[BC]$.",
      a: "med",
      why: "رأس + منتصف = **متوسط**.",
    },
    {
      q: "نقطة تلاقي ثلاثة منها هي مركز الدائرة التي تمسّ أضلاع المثلث الثلاثة من الداخل.",
      a: "bis",
      why: "الدائرة الماسّة (المرسومة داخل المثلث) مركزها $I$ نقطة تلاقي **المنصِّفات**.",
    },
    {
      q: "نقطة تلاقي ثلاثة منها قد تقع **خارج** المثلث المنفرج وهي مركز الدائرة المارّة بالرؤوس.",
      a: "axis",
      why: "مركز الدائرة المحيطة $O$ هو نقطة تلاقي **المحاور**، وهو خارج المثلث المنفرج.",
    },
    {
      q: "نقطة تلاقي ثلاثة منها تقع دائماً داخل المثلث، وتبعد عن كل رأس ثلثَي طول المستقيم الذي يمرّ به.",
      a: "med",
      why: "مركز الثقل $G$: $AG = \\frac{2}{3}AA'$. نقطة تلاقي **المتوسطات**.",
    },
  ];
}

function WhoAmI() {
  const R = riddles();
  const [ans, setAns] = useState<(Kind | null)[]>(R.map(() => null));
  const [i, setI] = useState(0);
  const done = ans.every((x) => x !== null);
  const score = ans.filter((x, k) => x === R[k].a).length;
  const cur = R[i];
  const chosen = ans[i];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {R.map((_, k) => (
            <button
              key={k}
              type="button"
              onClick={() => setI(k)}
              aria-label={`السؤال ${k + 1}`}
              className={`h-8 w-8 cursor-pointer rounded-lg text-sm font-bold transition ${
                k === i ? "bg-brand text-white shadow-md" : ans[k] === null ? "bg-white text-ink-2 ring-1 ring-line" : ans[k] === R[k].a ? "bg-med text-white" : "bg-alt text-white"
              }`}
            >
              <Tx>{`$${k + 1}$`}</Tx>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-sm text-muted">
          <span>
            <Tx>{`النتيجة: $${score}$ / $${R.length}$`}</Tx>
          </span>
          <button
            type="button"
            onClick={() => {
              setAns(R.map(() => null));
              setI(0);
            }}
            className="inline-flex cursor-pointer items-center gap-1 text-brand hover:underline"
          >
            <RotateCcw size={14} /> من جديد
          </button>
        </div>
      </div>

      <div className="rounded-3xl border border-line bg-white p-5 shadow-soft">
        <div className="grid items-center gap-5 md:grid-cols-[1fr_1.2fr]">
          {cur.fig ? <Fig items={cur.fig} w={320} maxH={250} pad={30} alt="شكل اللغز" grow={1.1} /> : <div className="grid h-40 place-items-center rounded-2xl bg-paper-2/70 text-5xl text-muted">؟</div>}
          <div>
            <div className="mb-1 text-sm font-semibold text-muted">
              <Tx>{`اللغز $${i + 1}$ من $${R.length}$ — من أنا؟`}</Tx>
            </div>
            <p className="mb-4 text-lg font-semibold leading-9 text-ink">
              <Tx>{cur.q}</Tx>
            </p>
            <div className="grid grid-cols-2 gap-2">
              {ORDER.map((k) => {
                const right = chosen !== null && k === cur.a;
                const wrong = chosen === k && k !== cur.a;
                return (
                  <button
                    key={k}
                    type="button"
                    disabled={chosen !== null}
                    onClick={() => setAns((p) => p.map((v, x) => (x === i ? k : v)))}
                    className={`cursor-pointer rounded-xl border-2 px-3 py-2.5 font-bold transition active:scale-95 ${
                      right
                        ? `${K[k].bg} border-transparent text-white shadow-lg`
                        : wrong
                          ? "border-alt bg-alt-soft text-alt-dark line-through"
                          : `${K[k].soft} ${K[k].dark} border-transparent hover:shadow-md disabled:opacity-60`
                    }`}
                  >
                    {K[k].name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        {chosen !== null ? (
          <div className={`pop mt-4 rounded-2xl p-4 leading-9 ${chosen === cur.a ? "bg-med-soft/70 text-med-dark" : "bg-alt-soft/70 text-alt-dark"}`}>
            <b>{chosen === cur.a ? "أحسنت! " : `الجواب الصحيح: ${K[cur.a].name}. `}</b>
            <Tx>{cur.why}</Tx>
          </div>
        ) : null}
        <div className="mt-4 flex justify-between">
          <Btn variant="ghost" disabled={i === 0} onClick={() => setI(i - 1)}>
            السابق
          </Btn>
          <Btn disabled={i === R.length - 1} onClick={() => setI(i + 1)}>
            التالي
          </Btn>
        </div>
      </div>

      {done ? (
        <div className="pop flex items-center gap-4 rounded-3xl bg-gradient-to-l from-bis-soft to-white p-5 shadow-soft">
          <Trophy className="shrink-0 text-bis" size={44} />
          <div>
            <div className="text-xl font-extrabold text-ink">
              <Tx>{`نتيجتك: $${score}$ من $${R.length}$`}</Tx>
            </div>
            <div className="text-ink-2">
              {score === R.length ? "ممتاز! أنت خبير في المستقيمات الأربعة." : score >= 7 ? "رائع! راجع الألغاز التي أخطأت فيها." : "تدرّب أكثر: عُد إلى الجدول وشجرة القرار ثم أعد المحاولة."}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function GameTab() {
  return (
    <div className="space-y-5">
      <P>
        لعبة التمييز: في كل لغز شكل أو وصف لأحد المستقيمات الأربعة. اختر اسمه الصحيح. تذكّر السؤالين: **هل يمرّ بالرأس؟** و**ماذا يفعل؟**
      </P>
      <WhoAmI />
    </div>
  );
}

/* ---------------------------------------------------------------- */
function SummaryTab() {
  const pts: { k: Kind; s: string; n: string; how: string; where: string; prop: string }[] = [
    { k: "axis", s: "O", n: "مركز الدائرة المحيطة", how: "محورا ضلعين", where: "داخل / منتصف الوتر / خارج", prop: "$OA = OB = OC = R$" },
    { k: "alt", s: "H", n: "مركز التعامد", how: "ارتفاعان", where: "داخل / رأس القائمة / خارج", prop: "نظام متعامد $A, B, C, H$" },
    { k: "med", s: "G", n: "مركز الثقل", how: "متوسطان", where: "داخل دائماً", prop: "$AG = \\dfrac{2}{3}AA'$" },
    { k: "bis", s: "I", n: "مركز الدائرة الماسّة", how: "منصِّفان", where: "داخل دائماً", prop: "$d(I,AB) = d(I,BC) = d(I,CA) = r$" },
  ];
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        {pts.map((p) => (
          <div key={p.k} className="overflow-hidden rounded-3xl border bg-white shadow-soft" style={{ borderColor: `${K[p.k].hex}55` }}>
            <div className={`flex items-center gap-4 px-5 py-4 text-white ${K[p.k].bg}`}>
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/20 text-3xl font-bold">
                <Tx>{`$${p.s}$`}</Tx>
              </span>
              <div>
                <div className="text-sm opacity-90">نقطة تلاقي {K[p.k].name === "المحور" ? "المحاور" : K[p.k].name === "الارتفاع" ? "الارتفاعات" : K[p.k].name === "المتوسط" ? "المتوسطات" : "المنصِّفات"}</div>
                <div className="text-xl font-bold">{p.n}</div>
              </div>
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 p-5 leading-8">
              <dt className="font-semibold text-muted">لإيجادها نرسم</dt>
              <dd>{p.how}</dd>
              <dt className="font-semibold text-muted">موضعها</dt>
              <dd>{p.where}</dd>
              <dt className="font-semibold text-muted">خاصّتها</dt>
              <dd>
                <Tx>{p.prop}</Tx>
              </dd>
            </dl>
          </div>
        ))}
      </div>

      <Callout kind="prop" title="خمس جمل تلخّص الوحدة">
        <ol className="list-decimal space-y-2 ps-6 leading-9">
          <li>
            **المحور** = عمودي + منتصف؛ كل نقطة عليه تبعد عن طرفي الضلع بُعدين متساويين؛ وثلاثة منها تلتقي في **$O$** (مركز الدائرة المارّة بالرؤوس).
          </li>
          <li>
            **الارتفاع** = رأس + عمودي؛ وثلاثة منها تلتقي في **$H$** (قد تكون خارج المثلث المنفرج).
          </li>
          <li>
            **المتوسط** = رأس + منتصف؛ وثلاثة منها تلتقي في **$G$** على ثلثَي كل متوسط من الرأس.
          </li>
          <li>
            **المنصِّف** = رأس + نصف الزاوية؛ كل نقطة عليه تبعد عن ضلعي الزاوية بُعدين متساويين؛ وثلاثة منها تلتقي في **$I$** (مركز الدائرة الماسّة).
          </li>
          <li>
            في المثلث **المتساوي الساقين** تتطابق الأربعة من الرأس، وفي **المتساوي الأضلاع** تتطابق النقاط الأربع، و$O, G, H$ دائماً على **خط أويلر**.
          </li>
        </ol>
      </Callout>
      <Callout kind="tip" title="جاهز للتحدّي؟">
        <P>انتقل الآن إلى قسم «المسائل» وحاول حلّ المسائل العشر بنفسك، ثم قارن بحلول «منطقة المعلّم».</P>
      </Callout>
    </div>
  );
}

export const compareSection: Section = {
  id: "compare",
  title: "المقارنة الشاملة",
  short: "المقارنة",
  kind: "brand",
  icon: <span className="font-bold">⇄</span>,
  tagline: "الفرق بين المحور والارتفاع والمتوسط والمنصِّف — جدول وشجرة قرار ومختبر ولعبة.",
  tabs: [
    { id: "cards", title: "الأربعة معاً", render: amWrap(CardsTab) },
    { id: "table", title: "جدول المقارنة", render: amWrap(TableTab) },
    { id: "lab", title: "المختبر الشامل", render: amWrap(LabTab) },
    { id: "tree", title: "كيف أميّزها؟", render: amWrap(TreeTab) },
    { id: "special", title: "الحالات الخاصة وأويلر", render: amWrap(SpecialTab) },
    { id: "game", title: "لعبة: من أنا؟", render: amWrap(GameTab) },
    { id: "summary", title: "الملخّص", render: amWrap(SummaryTab) },
  ],
};
