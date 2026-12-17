import registryJson from "../content/lesson-registry.json";
import type { ExamQuestion } from "./exam-types";

interface RegistryLesson {
  id: number;
  unitId: number;
  title: string;
  sourcePage: number;
  contentRef: string;
  practiceRef: string;
  assessmentRef: string;
}

interface RegistryUnit {
  id: number;
  title: string;
}

const registry = registryJson as unknown as { units: RegistryUnit[]; lessons: RegistryLesson[] };

const PAGE_RANGES: Record<number, string> = {
  1: "3–4", 2: "5–9", 3: "10–12", 4: "13–14", 5: "15–19", 6: "20–22",
  7: "28–35", 8: "36–37", 9: "41–45", 10: "46–48", 11: "49–54", 12: "55–58",
  13: "59–62", 14: "68–70", 15: "71–74", 16: "75–77", 17: "84–89", 18: "90–93",
};

const FIGURE_FILES: Record<number, string[]> = {
  1: ["src/components/figures/NaturalNumberFigures.tsx", "src/lib/natural-numbers.ts"],
  2: ["src/components/figures/IntegerFigures.tsx", "src/lib/integers.ts"],
  3: ["src/components/figures/IntegersMulDivFigures.tsx", "src/lib/integers-mul-div.ts"],
  4: ["src/components/figures/RationalNumberFigures.tsx", "src/lib/rational-numbers.ts"],
  5: ["src/components/figures/OperationsFigures.tsx", "src/lib/operations-rational.ts"],
  6: ["src/components/figures/CoordinatePlaneFigures.tsx", "src/lib/coordinate-plane.ts"],
  7: ["src/components/figures/AlgebraFigures.tsx", "src/lib/algebraic-expressions.ts"],
  8: ["src/components/figures/EquationsFigures.tsx", "src/lib/solving-equations.ts"],
  9: ["src/components/figures/ParallelogramFigures.tsx", "src/lib/parallelogram-symmetry.ts"],
  10: ["src/components/figures/ParallelogramAreaFigures.tsx", "src/lib/parallelogram-area.ts"],
  11: ["src/components/figures/ParallelLinesFigures.tsx", "src/lib/parallel-lines-transversal.ts"],
  12: ["src/components/figures/QuadrilateralFigure.tsx", "src/lib/unit-three-figures.ts"],
  13: ["src/components/figures/QuadrilateralFigure.tsx", "src/lib/quadrilateral-classification.ts"],
  14: ["src/components/figures/CentralSymmetryFigures.tsx", "src/lib/central-symmetry.ts"],
  15: ["src/components/figures/PointImageFigures.tsx", "src/lib/point-image.ts"],
  16: ["src/components/figures/CenterAxisFigures.tsx", "src/lib/center-axis-symmetry.ts"],
  17: ["src/components/figures/RatioFigures.tsx", "src/lib/ratio-proportion.ts"],
  18: ["src/components/figures/RatioFigures.tsx", "src/lib/ratio-proportion.ts"],
};

export function lessonSource(id: number) {
  return registry.lessons.find((lesson) => lesson.id === id);
}

export function unitTitle(id: number) {
  return registry.units.find((unit) => unit.id === id)?.title ?? "";
}

export function questionSources(question: ExamQuestion) {
  return question.sourceLessons
    .map((id) => lessonSource(id))
    .filter((lesson): lesson is RegistryLesson => Boolean(lesson))
    .map((lesson) => ({
      ...lesson,
      pageRange: PAGE_RANGES[lesson.id] ?? String(lesson.sourcePage),
      lessonFile: `src/content/${lesson.contentRef}`,
      practiceFile: `src/content/${lesson.practiceRef}`,
      assessmentFile: `src/content/${lesson.assessmentRef}`,
      figureFiles: FIGURE_FILES[lesson.id] ?? [],
    }));
}

export const curriculumRegistry = registry;