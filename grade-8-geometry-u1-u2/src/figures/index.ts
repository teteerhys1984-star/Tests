import type { ComponentType } from "react";
import { Figure1, Figure2, Figure3, Figure4, Figure5 } from "./part1";
import { Figure6, Figure7, Figure8, Figure9, Figure10 } from "./part2";

export const figures: Record<string, ComponentType> = {
  f1: Figure1,
  f2: Figure2,
  f3: Figure3,
  f4: Figure4,
  f5: Figure5,
  f6: Figure6,
  f7: Figure7,
  f8: Figure8,
  f9: Figure9,
  f10: Figure10,
};
