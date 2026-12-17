import { ProofLine } from "./ProofLine";
import { MathText } from "./MathText";
import type { ExamPart, PartAnswer } from "../lib/exam-types";

interface ProofEditorProps {
  part: ExamPart;
  value: PartAnswer;
  onChange: (value: PartAnswer) => void;
}

export function ProofEditor({ part, value, onChange }: ProofEditorProps) {
  const proof = value.proof ?? {};

  const update = (id: string, next: string) => {
    onChange({ ...value, proof: { ...proof, [id]: next } });
  };

  return (
    <div className="proof-editor" dir="rtl">
      {part.proofIntro && <p className="proof-intro"><MathText>{part.proofIntro}</MathText></p>}
      <div className="proof-lines">
        {(part.proofSlots ?? []).map((slot, index) => (
          <div className="proof-line" key={slot.id}>
            <span className="proof-index">{String(index + 1).padStart(2, "0")}</span>
            <div className="proof-sentence">
              <ProofLine slot={slot}>
              <input
                className="proof-input"
                aria-label={`فراغ ${index + 1} في البند ${part.label}`}
                dir="auto"
                autoComplete="off"
                value={proof[slot.id] ?? ""}
                onChange={(event) => update(slot.id, event.target.value)}
              />
              </ProofLine>
            </div>
          </div>
        ))}
      </div>
      <p className="proof-note">املئي كل فراغ مستقلاً. تُحتسب العلاقات الصحيحة حتى إن بقي فراغ آخر دون إجابة.</p>
    </div>
  );
}