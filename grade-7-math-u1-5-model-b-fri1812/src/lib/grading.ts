import geometryScenes from "../content/geometry-scenes.json";
import type {
  DiagramConfig,
  DrawingElement,
  ExamAttempt,
  ExamPart,
  ExamQuestion,
  GradeMark,
  GradeSummary,
  PartAnswer,
} from "./exam-types";

interface Point2D {
  x: number;
  y: number;
}

interface GeometrySceneData {
  viewBox: number[];
  origin?: number[];
  unit?: number;
  points?: Record<string, number[]>;
  center?: number[];
  axes?: { kind: string; start: number[]; end: number[] }[];
  base?: string[];
}

const scenes = geometryScenes as unknown as Record<string, GeometrySceneData>;

const DIGITS: Record<string, string> = {
  "٠": "0",
  "١": "1",
  "٢": "2",
  "٣": "3",
  "٤": "4",
  "٥": "5",
  "٦": "6",
  "٧": "7",
  "٨": "8",
  "٩": "9",
};

function westernDigits(value: string) {
  return value
    .replace(/[٠-٩]/g, (digit) => DIGITS[digit] ?? digit)
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)));
}

function replaceRepeated(value: string, pattern: RegExp, replacement: string) {
  let current = value;
  let previous = "";
  while (current !== previous) {
    previous = current;
    current = current.replace(pattern, replacement);
  }
  return current;
}

export function normalizeMath(value: string) {
  let result = westernDigits(value.normalize("NFKC"));
  result = result
    .replace(/\\\(|\\\)|\\\[|\\\]/g, "")
    .replace(/\\(?:left|right|displaystyle|textstyle)/g, "")
    .replace(/\\boxed\{([^{}]*)\}/g, "$1");
  result = result.replace(
    /(\d+)\s*\\frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g,
    "($1)+($2)/($3)",
  );
  result = replaceRepeated(
    result,
    /\\frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g,
    "($1)/($2)",
  );
  result = result
    .replace(/\\(?:times|cdot)/g, "*")
    .replace(/\\div/g, "/")
    .replace(/\\(?:ne|neq)/g, "!=")
    .replace(/\\(?:le|leq)/g, "<=")
    .replace(/\\(?:ge|geq)/g, ">=")
    .replace(/\\(?:parallel|mid)/g, "||")
    .replace(/\\(?:perp)/g, "_|_")
    .replace(/\\text\{([^{}]*)\}\^?\{?2?\}?/g, (_match, unit: string) =>
      /^(?:\s*(?:cm|m|SYP|شريط|شرائط)\s*)$/i.test(unit) ? "" : unit,
    )
    .replace(/\\mathrm\{([^{}]*)\}/g, "$1")
    .replace(/\\,/g, "")
    .replace(/−/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/\^?(?:°|\\circ|\\degree)C?/g, "")
    .replace(/[{}]/g, "")
    .replace(/(?:cm|m|SYP|شريط|شرائط)(?:\^?2)?/gi, "")
    .replace(/(\d),(?=\d{3}(?:,|[^\d]|$))/g, "$1")
    .replace(/\s+/g, "")
    .replace(/٫/g, ".")
    .replace(/[،;]+/g, ",");
  return result;
}

function evaluateArithmetic(value: string): number | undefined {
  const expression = normalizeMath(value);
  if (!expression || /[A-Za-z\u0600-\u06FF,]/.test(expression))
    return undefined;
  const tokens = expression.match(/(?:\d+(?:\.\d*)?|\.\d+)|[()+\-*/^]/g) ?? [];
  if (tokens.join("") !== expression) return undefined;

  let index = 0;
  const parsePrimary = (): number => {
    const token = tokens[index];
    if (token === "+" || token === "-") {
      index += 1;
      const value = parsePrimary();
      return token === "-" ? -value : value;
    }
    if (token === "(") {
      index += 1;
      const value = parseSum();
      if (tokens[index] !== ")") throw new Error("missing close parenthesis");
      index += 1;
      return value;
    }
    if (!token || !/^\d|^\./.test(token)) throw new Error("number expected");
    index += 1;
    return Number(token);
  };
  const parsePower = (): number => {
    let value = parsePrimary();
    if (tokens[index] === "^") {
      index += 1;
      value = value ** parsePower();
    }
    return value;
  };
  const parseProduct = (): number => {
    let value = parsePower();
    while (tokens[index] === "*" || tokens[index] === "/") {
      const operator = tokens[index++];
      const right = parsePower();
      value = operator === "*" ? value * right : value / right;
    }
    return value;
  };
  const parseSum = (): number => {
    let value = parseProduct();
    while (tokens[index] === "+" || tokens[index] === "-") {
      const operator = tokens[index++];
      const right = parseProduct();
      value = operator === "+" ? value + right : value - right;
    }
    return value;
  };

  try {
    const result = parseSum();
    return index === tokens.length && Number.isFinite(result)
      ? result
      : undefined;
  } catch {
    return undefined;
  }
}

function sameMath(actual: string, expected: string): boolean {
  const left = normalizeMath(actual);
  const right = normalizeMath(expected);
  if (!left || !right) return false;
  if (left === right) return true;
  // Compare ordered pairs and chains component by component, never by substring.
  const pair = /^\(([^,]+),([^,]+)\)$/;
  const a = left.match(pair),
    b = right.match(pair);
  if (a && b) return sameMath(a[1], b[1]) && sameMath(a[2], b[2]);
  if (right.includes("<")) {
    const terms = left.split("<");
    const key = right.split("<");
    return (
      terms.length === key.length &&
      terms.every((term, i) => sameMath(term, key[i]))
    );
  }
  if (left.startsWith("x=") && right.startsWith("x="))
    return sameMath(left.slice(2), right.slice(2));
  if (right.includes("x") && !right.includes("=")) {
    const linear = (expr: string) => {
      if (
        !/^[+-]?(?:\d+(?:\.\d+)?\*?)?x(?:[+-]\d+(?:\.\d+)?)?$|^\d+[+-]\d+\*?x$/.test(
          expr,
        )
      )
        return null;
      const [coefficient, constant] = expr
        .replace(/\*/g, "")
        .replace(/^(\d+)\+(\d+x)$/, "$2+$1")
        .split("x");
      return [Number(coefficient || 1), Number(constant || 0)];
    };
    const l = linear(left),
      r = linear(right);
    if (l && r) return l[0] === r[0] && l[1] === r[1];
  }
  const leftNumber = evaluateArithmetic(left);
  const rightNumber = evaluateArithmetic(right);
  return (
    leftNumber !== undefined &&
    rightNumber !== undefined &&
    Math.abs(leftNumber - rightNumber) < 1e-9
  );
}

function normalizeProof(value: string) {
  return westernDigits(value.normalize("NFKC").toLowerCase())
    .replace(/\\(?:overline|text|mathrm)\{([^{}]*)\}/g, "$1")
    .replace(/\\(?:left|right)/g, "")
    .replace(/′/g, "'")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[{}\[\]()\s]/g, "")
    .replace(/[^\p{L}\p{N}'=<>∥|]/gu, "");
}

export function proofMatches(actual: string, accepted: string[]) {
  const normalized = normalizeProof(actual);
  if (!normalized) return false;
  return accepted.some((candidate) => {
    const expected = normalizeProof(candidate);
    return expected !== "" && normalized === expected;
  });
}

function mathContains(actual: string, expected: string) {
  const value = normalizeMath(actual);
  const target = normalizeMath(expected);
  if (!value || !target) return false;
  if (sameMath(value, target)) return true;

  if (value.split("=").some((term) => sameMath(term, target))) return true;
  // Only complete terms can earn partial credit (x=50 must not match x=5).
  if (/^[+-]?\d+$/.test(target)) return false;
  const at = value.indexOf(target);
  return (
    at >= 0 &&
    (!at || !/[\d.]/.test(value[at - 1])) &&
    !/[\d.]/.test(value[at + target.length] ?? "")
  );
}

export function hasAnswer(answer?: PartAnswer) {
  if (!answer) return false;
  return Boolean(
    answer.choice?.trim() ||
      answer.final?.trim() ||
      answer.steps?.some((step) => step.trim()) ||
      Object.values(answer.proof ?? {}).some((entry) => entry.trim()) ||
      answer.drawing?.length,
  );
}

function gradeMath(part: ExamPart, answer?: PartAnswer) {
  const final = answer?.final?.trim() ?? "";
  const accepted = part.accepted ?? [];
  if (part.id === "q08a") {
    const input = final.normalize("NFKC").replace(/[{}\s]/g, "");
    const hasAreaUnit = /cm\^?2$/i.test(input);
    const wrongUnit = /(?:cm|mm|km|m)(?:\^?\d+)?$/i.test(input) && !hasAreaUnit;
    const numeric = normalizeMath(
      final.trim().replace(/(?:cm|km|mm|m)(?:\^?2|²)?$/i, ""),
    );
    if (sameMath(numeric, "36"))
      return part.maxScore - (wrongUnit ? part.rubric[2].marks : 0);
    const base = (answer?.steps ?? []).some((line) =>
      part.rubric[0].matches.some((m) => mathContains(line, m)),
    );
    return (
      (base ? part.rubric[0].marks : 0) +
      (hasAreaUnit ? part.rubric[2].marks : 0)
    );
  }
  if (final && accepted.some((candidate) => sameMath(final, candidate)))
    return part.maxScore;

  const work = [...(answer?.steps ?? []), final].filter(Boolean);
  const earned = part.rubric.reduce((total, criterion) => {
    const found = work.some((line) =>
      criterion.matches.some((match) => mathContains(line, match)),
    );
    return found ? total + criterion.marks : total;
  }, 0);
  return Math.min(part.maxScore, earned);
}

function gradeProof(part: ExamPart, answer?: PartAnswer) {
  const entries = answer?.proof ?? {};
  return Math.min(
    part.maxScore,
    (part.proofSlots ?? []).reduce(
      (total, slot) =>
        proofMatches(entries[slot.id] ?? "", slot.accepted)
          ? total + slot.marks
          : total,
      0,
    ),
  );
}

function pointOn(sceneName: string, coordinate: [number, number]): Point2D {
  const scene = scenes[sceneName];
  if (sceneName === "coordinate" && scene.origin && scene.unit) {
    return {
      x: scene.origin[0] + coordinate[0] * scene.unit,
      y: scene.origin[1] - coordinate[1] * scene.unit,
    };
  }
  return { x: coordinate[0], y: coordinate[1] };
}

function distance(a: Point2D, b: Point2D) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function pointFromElement(element: DrawingElement, first = true): Point2D {
  return first
    ? { x: element.x1 ?? element.x ?? 0, y: element.y1 ?? element.y ?? 0 }
    : { x: element.x2 ?? element.x ?? 0, y: element.y2 ?? element.y ?? 0 };
}

function gradeDrawing(
  config: DiagramConfig,
  part: ExamPart,
  answer?: PartAnswer,
) {
  const expected = config.expectedElements;
  const drawings = answer?.drawing ?? [];

  if (expected.some((item) => item.kind === "angle")) {
    const zones = new Set(
      drawings.filter((item) => item.kind === "angle").map((item) => item.zone),
    );
    return Math.min(
      part.maxScore,
      expected.filter((item) => zones.has(item.zone)).length,
    );
  }

  const pointTarget = expected.find(
    (item) => item.kind === "point" && item.coordinate,
  );
  if (pointTarget?.coordinate) {
    const point = drawings.find((item) => item.kind === "point");
    if (!point) return 0;
    const target = pointOn(config.scene, pointTarget.coordinate);
    const labelOk =
      normalizeProof(point.label ?? "") ===
      normalizeProof(pointTarget.label ?? "");
    const actual = { x: point.x ?? 0, y: point.y ?? 0 };
    const xOk = Math.abs(actual.x - target.x) <= 8;
    const yOk = Math.abs(actual.y - target.y) <= 8;
    return Math.min(part.maxScore, Number(labelOk) + Number(xOk) + Number(yOk));
  }

  const centerTarget = expected.find((item) => item.kind === "center");
  if (centerTarget) {
    const center = drawings.find((item) => item.kind === "center");
    if (!center) return 0;
    const targetCoordinates = scenes[config.scene].center;
    if (!targetCoordinates) return 0;
    const target = { x: targetCoordinates[0], y: targetCoordinates[1] };
    const actual = { x: center.x ?? 0, y: center.y ?? 0 };
    const gap = distance(actual, target);
    return gap <= 12
      ? part.maxScore
      : gap <= 32
        ? Math.min(1, part.maxScore)
        : 0;
  }

  const segmentTarget = expected.find(
    (item) => item.kind === "segment" && item.from && item.to,
  );
  if (segmentTarget?.from && segmentTarget.to) {
    const segment = drawings.find((item) => item.kind === "segment");
    const scene = scenes[config.scene];
    if (!segment || !scene.points || !scene.base) return 0;
    const targetStart = {
      x: scene.points[segmentTarget.from][0],
      y: scene.points[segmentTarget.from][1],
    };
    const baseStart = {
      x: scene.points[scene.base[0]][0],
      y: scene.points[scene.base[0]][1],
    };
    const baseEnd = {
      x: scene.points[scene.base[1]][0],
      y: scene.points[scene.base[1]][1],
    };
    const a = pointFromElement(segment);
    const b = pointFromElement(segment, false);
    const aAtVertex = distance(a, targetStart) <= 18;
    const bAtVertex = distance(b, targetStart) <= 18;
    const from = aAtVertex ? a : bAtVertex ? b : undefined;
    const foot = aAtVertex ? b : bAtVertex ? a : undefined;
    if (!from || !foot) return 0;
    const baseX = baseEnd.x - baseStart.x;
    const baseY = baseEnd.y - baseStart.y;
    const lengthSquared = baseX * baseX + baseY * baseY;
    const projection =
      ((foot.x - baseStart.x) * baseX + (foot.y - baseStart.y) * baseY) /
      lengthSquared;
    const lineDistance =
      Math.abs(
        (foot.x - baseStart.x) * baseY - (foot.y - baseStart.y) * baseX,
      ) / Math.sqrt(lengthSquared);
    const reachesBase =
      projection >= 0 && projection <= 1 && lineDistance <= 12;
    if (!reachesBase) return 0;
    const segmentX = foot.x - from.x;
    const segmentY = foot.y - from.y;
    const segmentLength = Math.hypot(segmentX, segmentY) || 1;
    const baseLength = Math.sqrt(lengthSquared) || 1;
    const perpendicular =
      Math.abs(segmentX * baseX + segmentY * baseY) /
        (segmentLength * baseLength) <=
      0.08;
    return perpendicular ? part.maxScore : Math.min(1, part.maxScore);
  }

  const expectedAxes = expected.filter(
    (item) => item.kind === "line" && item.axis,
  );
  if (expectedAxes.length) {
    const axisDefs = scenes[config.scene].axes ?? [];
    const lines = drawings.filter((item) => item.kind === "line");
    let earned = 0;
    for (const axis of expectedAxes) {
      const definition = axisDefs.find((item) => item.kind === axis.axis);
      const center = scenes[config.scene].center;
      if (!definition || !center) continue;
      const isPresent = lines.some((line) => {
        const a = pointFromElement(line);
        const b = pointFromElement(line, false);
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const length = Math.hypot(dx, dy) || 1;
        const directionOk =
          axis.axis === "horizontal"
            ? Math.abs(dy) / length <= 0.08
            : Math.abs(dx) / length <= 0.08;
        const centerGap =
          Math.abs((center[0] - a.x) * dy - (center[1] - a.y) * dx) / length;
        return directionOk && centerGap <= 12;
      });
      if (isPresent) earned += 1.5;
    }
    return Math.min(part.maxScore, earned);
  }

  return 0;
}

export function gradePart(part: ExamPart, answer?: PartAnswer): GradeMark {
  const attempted = hasAnswer(answer);
  if (!attempted)
    return {
      partId: part.id,
      earned: 0,
      max: part.maxScore,
      status: "unanswered",
    };

  let earned = 0;
  if (part.mode === "math") earned = gradeMath(part, answer);
  if (part.mode === "choice")
    earned = answer?.choice === part.correctChoice ? part.maxScore : 0;
  if (part.mode === "proof") earned = gradeProof(part, answer);
  if (part.mode === "diagram" && part.diagram)
    earned = gradeDrawing(part.diagram, part, answer);
  earned = Math.max(0, Math.min(part.maxScore, earned));

  const status =
    earned === part.maxScore ? "correct" : earned > 0 ? "partial" : "incorrect";
  const note =
    part.mode === "diagram"
      ? part.diagram?.evaluation
      : part.mode === "proof"
        ? "تُحتسب كل خانة صحيحة بصورة مستقلة، ولا يُشترط ترتيب واحد لكتابة المبررات."
        : undefined;
  return { partId: part.id, earned, max: part.maxScore, status, note };
}

export function gradeAttempt(
  questions: ExamQuestion[],
  attempt: Pick<ExamAttempt, "answers">,
): GradeSummary {
  const marks = questions.flatMap((question) =>
    question.parts.map((part) => gradePart(part, attempt.answers[part.id])),
  );
  const score = marks.reduce((total, mark) => total + mark.earned, 0);
  const maximum = marks.reduce((total, mark) => total + mark.max, 0);
  return {
    score: Math.round(score * 100) / 100,
    maximum,
    percentage: maximum ? Math.round((score / maximum) * 1000) / 10 : 0,
    correct: marks.filter((mark) => mark.status === "correct").length,
    partial: marks.filter((mark) => mark.status === "partial").length,
    incorrect: marks.filter((mark) => mark.status === "incorrect").length,
    unanswered: marks.filter((mark) => mark.status === "unanswered").length,
    marks,
  };
}

export function markFor(summary: GradeSummary | undefined, partId: string) {
  return summary?.marks.find((mark) => mark.partId === partId);
}

export function questionMaximum(question: ExamQuestion) {
  return question.parts.reduce((total, part) => total + part.maxScore, 0);
}

export function answerFor(answers: Record<string, PartAnswer>, partId: string) {
  return answers[partId] ?? {};
}
