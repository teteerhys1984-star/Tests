import type { ReactNode } from "react";
import type { ProofSlot } from "../lib/exam-types";
import { splitSlot } from "../lib/direction";
import { MathText } from "./MathText";

export function ProofLine({
  slot,
  children,
}: {
  slot: ProofSlot;
  children: ReactNode;
}) {
  const { prefix, equation, unit, suffix } = splitSlot(slot.before, slot.after);
  return (
    <>
      <MathText>{prefix}</MathText>
      {equation || unit ? (
        <bdi className="proof-expression" dir="ltr">
          <MathText>{equation}</MathText> {children}
          {unit && ` ${unit.trim()}`}
        </bdi>
      ) : (
        children
      )}
      <MathText>{suffix}</MathText>
    </>
  );
}
