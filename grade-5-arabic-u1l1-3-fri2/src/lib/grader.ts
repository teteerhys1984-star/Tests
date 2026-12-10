import {
  normalizeArabicLoose,
  normalizeArabicPreserveHamza,
  roundScore,
} from "@/lib/arabic-normalize";
import { EXAM_META, getFullQuestions } from "@/lib/exam-data";
import type {
  BranchAnswerValue,
  ExamSection,
  FullBranch,
  GradedAttempt,
  GradedBranch,
  GradedQuestion,
  GradedStatus,
  GradedSubItem,
  IrabAnswerSpec,
  SectionScoreSummary,
  StudentAnswers,
} from "@/lib/types";

function statusFromScore(
  earned: number,
  max: number,
  answered: boolean
): GradedStatus {
  if (!answered) return "unanswered";
  const e = roundScore(earned);
  const m = roundScore(max);
  if (e >= m && m > 0) return "correct";
  if (e > 0) return "partial";
  return "wrong";
}

function gradeIrabWord(
  spec: IrabAnswerSpec,
  rawInput: string,
  maxPoints: number
): { earned: number; status: GradedStatus; note?: string } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { earned: 0, status: "unanswered" };
  }

  const n = normalizeArabicLoose(trimmed);
  const has = (token: string) => n.includes(normalizeArabicLoose(token));

  switch (spec.matcherKey) {
    case "natasharak": {
      if (
        has("ماض") ||
        has("ماضي") ||
        has("منصوب") ||
        has("مجزوم") ||
        has("مجرور") ||
        has("مبتدأ")
      ) {
        return {
          earned: 0,
          status: "wrong",
          note: "«نتشاركُ» فعل مضارع مرفوع بالضمة، وليس ماضياً ولا منصوباً ولا مجزوماً.",
        };
      }
      const hasMudari = has("مضارع");
      const hasMarfu = has("مرفوع");
      const hasDamma = has("ضمه") || has("الضمه") || has("بالضمه");
      const hasFael =
        (has("فاعل") || has("والفاعل")) && (has("مستتر") || has("نحن"));
      if (hasMudari && hasMarfu && hasDamma && hasFael) {
        return { earned: maxPoints, status: "correct" };
      }
      if (hasMudari && hasMarfu) {
        const missing: string[] = [];
        if (!hasDamma) missing.push("علامة الرفع (الضمة)");
        if (!hasFael) missing.push("الفاعل (ضمير مستتر تقديره «نحن»)");
        return {
          earned: roundScore(maxPoints * 0.5),
          status: "partial",
          note: `إعراب جزئي صحيح؛ يُستكمل بذكر ${missing.join(" و")}.`,
        };
      }
      return {
        earned: 0,
        status: "wrong",
        note: "راجع إعراب الفعل المضارع المرفوع والفاعل المستتر.",
      };
    }

    case "fi": {
      if (
        has("فعل") ||
        has("اسم") ||
        has("نصب") ||
        has("جزم") ||
        has("عطف") ||
        has("مبتدأ")
      ) {
        return {
          earned: 0,
          status: "wrong",
          note: "«في» حرف جر مبني على السكون لا محل له من الإعراب.",
        };
      }
      if (has("حرف جر") || (has("حرف") && has("جر"))) {
        return { earned: maxPoints, status: "correct" };
      }
      return {
        earned: 0,
        status: "wrong",
        note: "«في» من حروف الجر.",
      };
    }

    case "rasm": {
      if (
        has("مرفوع") ||
        has("منصوب") ||
        has("مجزوم") ||
        has("فاعل") ||
        has("مفعول") ||
        has("مبتدأ") ||
        has("خبر") ||
        has("فعل")
      ) {
        return {
          earned: 0,
          status: "wrong",
          note: "«رسمِ» اسم مجرور بحرف الجر «في» وعلامة جره الكسرة.",
        };
      }
      const hasIsmMajrur = has("اسم مجرور");
      const hasKasra = has("كسره") || has("الكسره") || has("بالكسره");
      if (hasIsmMajrur && hasKasra) {
        return { earned: maxPoints, status: "correct" };
      }
      if (hasIsmMajrur) {
        return {
          earned: roundScore(maxPoints * 0.5),
          status: "partial",
          note: "إعراب جزئي صحيح؛ يُستكمل بذكر علامة الجر (الكسرة الظاهرة).",
        };
      }
      return {
        earned: 0,
        status: "wrong",
        note: "الكلمة جاءت بعد حرف الجر «في» فهي اسم مجرور بالكسرة.",
      };
    }

    case "alfikra": {
      if (
        has("مرفوع") ||
        has("منصوب") ||
        has("مجزوم") ||
        has("فاعل") ||
        has("مفعول") ||
        has("مبتدأ") ||
        has("خبر") ||
        has("فعل") ||
        has("نعت")
      ) {
        return {
          earned: 0,
          status: "wrong",
          note: "«الفكرةِ» مضاف إليه مجرور وعلامة جره الكسرة.",
        };
      }
      const hasMudaf = has("مضاف اليه");
      const hasMajrur = has("مجرور");
      const hasKasra = has("كسره") || has("الكسره") || has("بالكسره");
      if (hasMudaf && hasKasra) {
        return { earned: maxPoints, status: "correct" };
      }
      if (hasMudaf) {
        return {
          earned: roundScore(maxPoints * 0.5),
          status: "partial",
          note: hasMajrur
            ? "إعراب جزئي صحيح؛ يُستكمل بذكر علامة الجر (الكسرة)."
            : "إعراب جزئي صحيح؛ يُستكمل بذكر (مجرور وعلامة جره الكسرة).",
        };
      }
      return {
        earned: 0,
        status: "wrong",
        note: "«الفكرةِ» أُضيفت إلى «رسمِ» فهي مضاف إليه مجرور بالكسرة.",
      };
    }

    case "lam": {
      if (
        has("نصب") ||
        has("ناصب") ||
        has("حرف جر") ||
        has("فعل") ||
        has("مبتدأ") ||
        has("خبر")
      ) {
        return {
          earned: 0,
          status: "wrong",
          note: "«لمْ» حرف نفي وجزم، وليست حرف نصب أو جر.",
        };
      }
      const hasParticle = has("حرف") || has("اداه");
      const hasJazm = has("جزم") || has("جازم");
      const hasNafi = has("نفي") || has("نافي");
      if (hasParticle && hasJazm) {
        return { earned: maxPoints, status: "correct" };
      }
      if (hasParticle && hasNafi) {
        return {
          earned: roundScore(maxPoints * 0.5),
          status: "partial",
          note: "ذكرتَ «النفي» بشكل صحيح، وبقي ذكر «الجزم» (حرف نفي وجزم).",
        };
      }
      return {
        earned: 0,
        status: "wrong",
        note: "«لمْ» حرف نفي وجزم مبني على السكون.",
      };
    }

    case "tulid": {
      // Remove any trailing clause describing "ها" so its word "نصب" doesn't interfere
      const verbPart = n.split(/\sو?ها\s|\sوالهاء\s|ضمير متصل/)[0] ?? n;
      const vHas = (tok: string) => verbPart.includes(normalizeArabicLoose(tok));
      if (
        vHas("مرفوع") ||
        vHas("منصوب") ||
        vHas("ماض") ||
        vHas("ماضي") ||
        vHas("مجرور") ||
        vHas("مبتدأ")
      ) {
        return {
          earned: 0,
          status: "wrong",
          note: "«تُولِدْ» فعل مضارع مجزوم بـ«لم» وعلامة جزمه السكون.",
        };
      }
      const hasMudari = vHas("مضارع");
      const hasMajzum = vHas("مجزوم");
      const hasSukun = vHas("سكون") || vHas("السكون") || vHas("بالسكون");
      if (hasMudari && hasMajzum && hasSukun) {
        return { earned: maxPoints, status: "correct" };
      }
      if (hasMudari && hasMajzum) {
        return {
          earned: roundScore(maxPoints * 0.5),
          status: "partial",
          note: "إعراب جزئي صحيح؛ يُستكمل بذكر علامة الجزم (السكون).",
        };
      }
      return {
        earned: 0,
        status: "wrong",
        note: "سبق الفعلَ حرفُ الجزم «لمْ»، فهو فعل مضارع مجزوم وعلامة جزمه السكون.",
      };
    }

    case "ha_obj": {
      if (
        has("فاعل") ||
        has("مضاف اليه") ||
        has("مجرور") ||
        has("في محل جر") ||
        has("في محل رفع") ||
        has("مبتدأ") ||
        has("خبر")
      ) {
        return {
          earned: 0,
          status: "wrong",
          note: "الضمير «ها» هنا في محل نصب مفعول به (والفاعل هو «البذرةُ»).",
        };
      }
      const hasPronoun = has("ضمير متصل") || has("ضمير");
      const hasMafool = has("مفعول به") || has("مفعول");
      const hasNasb = has("نصب") || has("منصوب");
      if (hasPronoun && hasMafool && hasNasb) {
        return { earned: maxPoints, status: "correct" };
      }
      if ((hasPronoun && hasMafool) || hasMafool || (hasPronoun && hasNasb)) {
        return {
          earned: roundScore(maxPoints * 0.5),
          status: "partial",
          note: "إعراب جزئي صحيح؛ الصيغة التامة: «ضمير متصل مبني في محل نصب مفعول به».",
        };
      }
      return {
        earned: 0,
        status: "wrong",
        note: "«ها» ضمير متصل مبني في محل نصب مفعول به.",
      };
    }
  }
}

function gradeBranch(
  branch: FullBranch,
  rawAnswer: BranchAnswerValue | undefined
): GradedBranch {
  const key = branch.answerKey;
  const subItems: GradedSubItem[] = [];
  let earned = 0;
  let anyAnswered = false;
  let studentSummary = "لم يُجَب عنه";

  switch (branch.kind) {
    case "mcq": {
      const selected =
        typeof rawAnswer === "string" ? rawAnswer.trim() : "";
      anyAnswered = selected.length > 0;
      const opt = branch.mcqOptions?.find((o) => o.letter === selected);
      studentSummary = opt
        ? `${opt.letter}) ${opt.text}`
        : anyAnswered
        ? selected
        : "لم يُجَب عنه";
      if (anyAnswered && selected === key.correctMcq) {
        earned = branch.points;
      }
      const correctOpt = branch.mcqOptions?.find(
        (o) => o.letter === key.correctMcq
      );
      subItems.push({
        label: `الفرع (${branch.letter})`,
        studentValue: studentSummary,
        modelValue: correctOpt
          ? `${correctOpt.letter}) ${correctOpt.text}`
          : key.modelAnswerSummary,
        earned: roundScore(earned),
        max: branch.points,
        status: statusFromScore(earned, branch.points, anyAnswered),
      });
      break;
    }

    case "multi_select": {
      const selectedIds = Array.isArray(rawAnswer)
        ? Array.from(new Set(rawAnswer.filter((x) => typeof x === "string")))
        : [];
      anyAnswered = selectedIds.length > 0;
      const correctSet = new Set(key.correctMultiIds ?? []);
      const options = branch.multiOptions ?? [];
      const labelById = new Map(options.map((o) => [o.id, o.label]));

      studentSummary = anyAnswered
        ? selectedIds.map((id) => labelById.get(id) ?? id).join(" — ")
        : "لم يُجَب عنه";

      let rightPicks = 0;
      let wrongPicks = 0;
      for (const id of selectedIds) {
        if (correctSet.has(id)) rightPicks += 1;
        else wrongPicks += 1;
      }
      const perCorrect =
        correctSet.size > 0 ? branch.points / correctSet.size : 1;
      const rawScore = rightPicks * perCorrect - wrongPicks * 0.5;
      earned = anyAnswered
        ? roundScore(Math.max(0, Math.min(branch.points, rawScore)))
        : 0;

      const note =
        wrongPicks > 0
          ? `تم اختيار ${rightPicks} كلمة صحيحة و${wrongPicks} كلمة خاطئة (خُصم 0.5 علامة لكل كلمة خاطئة).`
          : anyAnswered && rightPicks < correctSet.size
          ? `تم اختيار ${rightPicks} من أصل ${correctSet.size} كلمات صحيحة.`
          : undefined;

      subItems.push({
        label: "الكلمات المختارة",
        studentValue: studentSummary,
        modelValue: key.modelAnswerSummary,
        earned,
        max: branch.points,
        status: statusFromScore(earned, branch.points, anyAnswered),
        note,
      });
      break;
    }

    case "classify": {
      const map =
        rawAnswer && typeof rawAnswer === "object" && !Array.isArray(rawAnswer)
          ? (rawAnswer as Record<string, string>)
          : {};
      const items = branch.classifyItems ?? [];
      const expected = key.classifyAnswers ?? {};
      const parts: string[] = [];

      for (const item of items) {
        const val = typeof map[item.id] === "string" ? map[item.id].trim() : "";
        const isAns = val.length > 0;
        if (isAns) anyAnswered = true;
        const exp = expected[item.id] ?? "";
        const itemEarned = isAns && val === exp ? item.points : 0;
        earned += itemEarned;
        parts.push(`${item.prompt}: ${isAns ? val : "—"}`);
        subItems.push({
          label: item.prompt,
          studentValue: isAns ? val : "لم يُجَب عنه",
          modelValue: exp,
          earned: roundScore(itemEarned),
          max: item.points,
          status: statusFromScore(itemEarned, item.points, isAns),
        });
      }
      studentSummary = anyAnswered ? parts.join(" | ") : "لم يُجَب عنه";
      earned = roundScore(earned);
      break;
    }

    case "order_sequence": {
      const map =
        rawAnswer && typeof rawAnswer === "object" && !Array.isArray(rawAnswer)
          ? (rawAnswer as Record<string, string>)
          : {};
      const items = branch.sequenceItems ?? [];
      const expected = key.sequenceAnswers ?? {};
      const parts: string[] = [];

      for (const item of items) {
        const val = typeof map[item.id] === "string" ? map[item.id].trim() : "";
        const isAns = val.length > 0;
        if (isAns) anyAnswered = true;
        const expNum = expected[item.id];
        const isRight = isAns && Number(val) === expNum;
        const itemEarned = isRight ? item.points : 0;
        earned += itemEarned;
        parts.push(`(${isAns ? val : "—"}) ${item.text.slice(0, 32)}…`);
        subItems.push({
          label: item.text,
          studentValue: isAns ? `الترتيب ${val}` : "لم يُجَب عنه",
          modelValue: `الترتيب ${expNum}`,
          earned: roundScore(itemEarned),
          max: item.points,
          status: statusFromScore(itemEarned, item.points, isAns),
        });
      }
      studentSummary = anyAnswered ? parts.join(" | ") : "لم يُجَب عنه";
      earned = roundScore(earned);
      break;
    }

    case "true_false_correct": {
      const map =
        rawAnswer && typeof rawAnswer === "object" && !Array.isArray(rawAnswer)
          ? (rawAnswer as Record<string, string>)
          : {};
      const verdict =
        map.verdict === "true" || map.verdict === "false" ? map.verdict : "";
      const correction =
        typeof map.correction === "string" ? map.correction.trim() : "";
      const hasVerdict = verdict.length > 0;
      const hasCorrection = correction.length > 0;
      anyAnswered = hasVerdict || hasCorrection;

      const half = roundScore(branch.points / 2);
      const verdictEarned =
        hasVerdict && verdict === key.tfCorrectVerdict ? half : 0;
      const correctionEarned =
        hasCorrection && correction === key.tfCorrectOption ? half : 0;
      earned = roundScore(verdictEarned + correctionEarned);

      const verdictLabel =
        verdict === "true" ? "صح" : verdict === "false" ? "خطأ" : "لم يُجَب عنه";
      const expectedVerdictLabel =
        key.tfCorrectVerdict === "true" ? "صح" : "خطأ";

      const chosenOpt = branch.tfCorrectionOptions?.find(
        (o) => o.letter === correction
      );
      const modelOpt = branch.tfCorrectionOptions?.find(
        (o) => o.letter === key.tfCorrectOption
      );

      subItems.push({
        label: "الحكم على العبارة",
        studentValue: verdictLabel,
        modelValue: expectedVerdictLabel,
        earned: verdictEarned,
        max: half,
        status: statusFromScore(verdictEarned, half, hasVerdict),
      });
      subItems.push({
        label: "التصحيح من النص",
        studentValue: chosenOpt
          ? `${chosenOpt.letter}) ${chosenOpt.text}`
          : hasCorrection
          ? correction
          : "لم يُجَب عنه",
        modelValue: modelOpt
          ? `${modelOpt.letter}) ${modelOpt.text}`
          : key.modelAnswerSummary,
        earned: correctionEarned,
        max: half,
        status: statusFromScore(correctionEarned, half, hasCorrection),
      });

      studentSummary = anyAnswered
        ? `${verdictLabel}${
            chosenOpt ? ` — التصحيح: ${chosenOpt.letter}) ${chosenOpt.text}` : ""
          }`
        : "لم يُجَب عنه";
      break;
    }

    case "justify_structured": {
      const map =
        rawAnswer && typeof rawAnswer === "object" && !Array.isArray(rawAnswer)
          ? (rawAnswer as Record<string, Record<string, string>>)
          : {};
      const groups = branch.justifyGroups ?? [];
      const expectedGroups = key.justifyAnswers ?? {};
      const summaryParts: string[] = [];

      for (const group of groups) {
        const gAns =
          map[group.id] && typeof map[group.id] === "object"
            ? map[group.id]
            : {};
        const gExp = expectedGroups[group.id] ?? {};
        const stepLabels: string[] = [];

        for (const step of group.steps) {
          const val =
            typeof gAns[step.id] === "string" ? gAns[step.id].trim() : "";
          const isAns = val.length > 0;
          if (isAns) anyAnswered = true;
          const exp = gExp[step.id] ?? "";
          const stepEarned = isAns && val === exp ? step.points : 0;
          earned += stepEarned;
          stepLabels.push(isAns ? val : "—");

          subItems.push({
            label: `${group.targetWord} — ${step.label}`,
            studentValue: isAns ? val : "لم يُجَب عنه",
            modelValue: exp,
            earned: roundScore(stepEarned),
            max: step.points,
            status: statusFromScore(stepEarned, step.points, isAns),
          });
        }
        summaryParts.push(`${group.targetWord}: ${stepLabels.join(" / ")}`);
      }
      studentSummary = anyAnswered ? summaryParts.join(" | ") : "لم يُجَب عنه";
      earned = roundScore(earned);
      break;
    }

    case "short_blanks": {
      const map =
        rawAnswer && typeof rawAnswer === "object" && !Array.isArray(rawAnswer)
          ? (rawAnswer as Record<string, string>)
          : {};
      const fields = branch.blanks ?? [];
      const specs = new Map((key.blankSpecs ?? []).map((s) => [s.id, s]));
      const usedPoolKeys = new Map<string, Set<string>>();
      const summaryParts: string[] = [];

      for (const field of fields) {
        const raw = typeof map[field.id] === "string" ? map[field.id].trim() : "";
        const isAns = raw.length > 0;
        if (isAns) anyAnswered = true;
        const spec = specs.get(field.id);

        let fieldEarned = 0;
        let note: string | undefined;
        let modelVal = spec?.canonical ?? "";

        if (isAns && spec) {
          if (spec.distinctPool && spec.poolEntries) {
            const used =
              usedPoolKeys.get(spec.distinctPool) ?? new Set<string>();
            usedPoolKeys.set(spec.distinctPool, used);

            const exactNorm = normalizeArabicPreserveHamza(raw);
            const looseNorm = normalizeArabicLoose(raw);

            const exactMatch = spec.poolEntries.find((entry) =>
              entry.exactForms.some(
                (f) => normalizeArabicPreserveHamza(f) === exactNorm
              )
            );
            const looseMatch =
              exactMatch ??
              spec.poolEntries.find((entry) =>
                [...entry.exactForms, ...entry.looseForms].some(
                  (f) => normalizeArabicLoose(f) === looseNorm
                )
              );

            const poolLabels = spec.poolEntries.map((e) => e.display).join(" / ");
            modelVal = `إحدى الكلمات: ${poolLabels}`;

            if (exactMatch) {
              if (used.has(exactMatch.key)) {
                fieldEarned = 0;
                note =
                  "كلمة مكرّرة؛ تم احتساب هذه الكلمة في فراغ سابق، والمطلوب كلمة مختلفة.";
              } else {
                used.add(exactMatch.key);
                fieldEarned = field.points;
              }
            } else if (looseMatch) {
              if (used.has(looseMatch.key)) {
                fieldEarned = 0;
                note =
                  "كلمة مكرّرة؛ تم احتساب هذه الكلمة في فراغ سابق، والمطلوب كلمة مختلفة.";
              } else {
                used.add(looseMatch.key);
                if (spec.checkHamzaSpelling) {
                  fieldEarned = roundScore(field.points * 0.5);
                  note = `اختيار الكلمة صحيح، لكن يوجد خطأ كتابي في رسم الهمزة؛ الرسم الصحيح: «${looseMatch.display}».`;
                } else {
                  fieldEarned = field.points;
                  note = `إجابة صحيحة؛ ويُراعى الرسم الإملائي الأدق: «${looseMatch.display}».`;
                }
              }
            } else {
              fieldEarned = 0;
            }
          } else {
            const normLoose = normalizeArabicLoose(raw);
            const normHamza = normalizeArabicPreserveHamza(raw);
            const isDirect = spec.accepted.some(
              (acc) =>
                normalizeArabicPreserveHamza(acc) === normHamza ||
                normalizeArabicLoose(acc) === normLoose
            );

            if (isDirect) {
              fieldEarned = field.points;
            } else if (
              spec.acceptedWithNote &&
              spec.acceptedWithNote.forms.some(
                (f) =>
                  normalizeArabicPreserveHamza(f) === normHamza ||
                  normalizeArabicLoose(f) === normLoose
              )
            ) {
              fieldEarned = spec.acceptedWithNote.fullCredit
                ? field.points
                : roundScore(field.points * 0.5);
              note = spec.acceptedWithNote.note;
            }
          }
        } else if (spec?.distinctPool && spec.poolEntries) {
          modelVal = `إحدى الكلمات: ${spec.poolEntries
            .map((e) => e.display)
            .join(" / ")}`;
        }

        earned += fieldEarned;
        summaryParts.push(`${field.label}: ${isAns ? raw : "—"}`);
        subItems.push({
          label: field.label,
          studentValue: isAns ? raw : "لم يُجَب عنه",
          modelValue: modelVal,
          earned: roundScore(fieldEarned),
          max: field.points,
          status: statusFromScore(fieldEarned, field.points, isAns),
          note,
        });
      }

      studentSummary = anyAnswered ? summaryParts.join(" | ") : "لم يُجَب عنه";
      earned = roundScore(earned);
      break;
    }

    case "irab_blanks": {
      const map =
        rawAnswer && typeof rawAnswer === "object" && !Array.isArray(rawAnswer)
          ? (rawAnswer as Record<string, string>)
          : {};
      const allFields = (branch.irabGroups ?? []).flatMap((g) => g.fields);
      const specs = new Map((key.irabSpecs ?? []).map((s) => [s.id, s]));
      const summaryParts: string[] = [];

      for (const field of allFields) {
        const spec = specs.get(field.id);
        let raw = typeof map[field.id] === "string" ? map[field.id].trim() : "";
        let borrowedFromTulid = false;

        // If student left "ـها" empty but wrote its full parsing inside "تُولِدْ", give fair credit.
        if (!raw && field.id === "irab_ha" && typeof map["irab_tulid"] === "string") {
          const tulidNorm = normalizeArabicLoose(map["irab_tulid"]);
          if (
            tulidNorm.includes("ضمير متصل") &&
            (tulidNorm.includes("مفعول به") || tulidNorm.includes("مفعول"))
          ) {
            raw = map["irab_tulid"].trim();
            borrowedFromTulid = true;
          }
        }

        const isAns = raw.length > 0;
        if (isAns) anyAnswered = true;

        if (!spec) continue;
        const graded = gradeIrabWord(spec, raw, field.points);
        earned += graded.earned;
        summaryParts.push(
          `${field.label}: ${
            borrowedFromTulid ? "(وَرَدَ ضمن فراغ تُولِدْ)" : isAns ? raw : "—"
          }`
        );

        subItems.push({
          label: `إعراب «${spec.word}»`,
          studentValue: borrowedFromTulid
            ? `${raw} (وَرَدَ ضمن فراغ تُولِدْ)`
            : isAns
            ? raw
            : "لم يُجَب عنه",
          modelValue: spec.canonical,
          earned: roundScore(graded.earned),
          max: field.points,
          status: graded.status,
          note: borrowedFromTulid
            ? "تم احتساب إعراب الضمير «ها» الوارد في فراغ «تُولِدْ»."
            : graded.note,
        });
      }

      studentSummary = anyAnswered ? summaryParts.join(" | ") : "لم يُجَب عنه";
      earned = roundScore(earned);
      break;
    }
  }

  const branchStatus = statusFromScore(earned, branch.points, anyAnswered);

  return {
    id: branch.id,
    letter: branch.letter,
    kind: branch.kind,
    prompt: branch.prompt,
    earned: roundScore(earned),
    max: branch.points,
    status: branchStatus,
    answerStatus: key.answerStatus,
    studentSummary,
    modelSummary: key.modelAnswerSummary,
    ruleOrEvidence: key.ruleOrEvidence,
    explanation: key.explanation,
    rubric: key.rubric,
    acceptedAlternatives: key.acceptedAlternatives,
    subItems,
  };
}

export function gradeExam(
  attemptCode: string,
  studentName: string,
  answers: StudentAnswers
): GradedAttempt {
  const fullQuestions = getFullQuestions();
  const gradedQuestions: GradedQuestion[] = [];

  const sectionEarned: Record<ExamSection, number> = {
    reading: 0,
    grammar: 0,
    dictation: 0,
  };
  const sectionMax: Record<ExamSection, number> = {
    reading: 0,
    grammar: 0,
    dictation: 0,
  };

  let correctCount = 0;
  let partialCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;
  let totalBranches = 0;

  for (const q of fullQuestions) {
    const gradedBranches: GradedBranch[] = [];
    let qEarned = 0;

    for (const b of q.branches) {
      totalBranches += 1;
      const gb = gradeBranch(b, answers[b.id]);
      gradedBranches.push(gb);
      qEarned += gb.earned;

      if (gb.status === "correct") correctCount += 1;
      else if (gb.status === "partial") partialCount += 1;
      else if (gb.status === "wrong") wrongCount += 1;
      else unansweredCount += 1;
    }

    qEarned = roundScore(qEarned);
    sectionEarned[q.section] = roundScore(sectionEarned[q.section] + qEarned);
    sectionMax[q.section] = roundScore(sectionMax[q.section] + q.totalPoints);

    gradedQuestions.push({
      id: q.id,
      number: q.number,
      section: q.section,
      sectionLabel: q.sectionLabel,
      title: q.title,
      earned: qEarned,
      max: q.totalPoints,
      branches: gradedBranches,
    });
  }

  const totalScore = roundScore(
    sectionEarned.reading + sectionEarned.grammar + sectionEarned.dictation
  );
  const maxScore = roundScore(
    sectionMax.reading + sectionMax.grammar + sectionMax.dictation
  );
  const percentage = maxScore > 0 ? roundScore((totalScore / maxScore) * 100) : 0;

  const sections: SectionScoreSummary[] = (
    ["reading", "grammar", "dictation"] as ExamSection[]
  ).map((sec) => {
    const e = roundScore(sectionEarned[sec]);
    const m = roundScore(sectionMax[sec]);
    return {
      section: sec,
      label: EXAM_META.sectionTargets[sec].label,
      earned: e,
      max: m,
      percentage: m > 0 ? roundScore((e / m) * 100) : 0,
    };
  });

  return {
    attemptCode,
    studentName: studentName.trim(),
    totalScore,
    maxScore,
    percentage,
    readingScore: roundScore(sectionEarned.reading),
    grammarScore: roundScore(sectionEarned.grammar),
    dictationScore: roundScore(sectionEarned.dictation),
    correctCount,
    partialCount,
    wrongCount,
    unansweredCount,
    totalBranches,
    sections,
    questions: gradedQuestions,
  };
}
