import type { ModelId } from "../themes";
import type { ExamModel, QuestionBranch } from "../types";
import { MODEL_W } from "./models";

export const EXAM_MODELS: Record<ModelId, ExamModel> = {
  W: MODEL_W,
};

export interface FlattenedBranch extends QuestionBranch {
  q: number;
  j: number;
  flatIndex: number;
  diagramKey?: string;
}

export function getModelItems(modelId: ModelId): FlattenedBranch[] {
  const model = EXAM_MODELS[modelId];
  let idx = 0;
  return model.groups.flatMap((g, q) =>
    g.branches.map((b, j) => ({
      ...b,
      q,
      j,
      flatIndex: idx++,
      diagramKey: g.diagramKey,
    })),
  );
}

export function getGroupTotal(model: ExamModel, q: number): number {
  return model.groups[q].branches.reduce((s, b) => s + b.m, 0);
}

export function getModelTotal(model: ExamModel): number {
  return model.groups.reduce((s, _, q) => s + getGroupTotal(model, q), 0);
}
