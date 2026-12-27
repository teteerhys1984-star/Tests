// الشرح الإثرائي القابل للطيّ: الفكرة، الخطأ الشائع، فكرة أبعد من الكتاب، نصيحة امتحانية.
import { Lightbulb, Sparkles, Target, TriangleAlert } from "lucide-react";
import { useState } from "react";
import type { Enrich } from "../data/enrich";
import { Text } from "./Math";

const BLOCKS = [
  { key: "idea", label: "الفكرة", icon: Lightbulb, cls: "idea" },
  { key: "common", label: "خطأ شائع", icon: TriangleAlert, cls: "common" },
  { key: "beyond", label: "أبعد من الكتاب", icon: Sparkles, cls: "beyond" },
  { key: "tip", label: "نصيحة امتحانية", icon: Target, cls: "tip" },
] as const;

export function EnrichBox({ e }: { e: Enrich }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`enrich${open ? " open" : ""}`}>
      <button
        type="button"
        className="enrich__toggle"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <Lightbulb size={16} />
        <span>الشرح الإثرائي</span>
        <span className="enrich__sign">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div className="enrich__body">
          {BLOCKS.map(({ key, label, icon: Icon, cls }) => (
            <div className={`enrich__row ${cls}`} key={key}>
              <span className="enrich__tag">
                <Icon size={14} />
                {label}
              </span>
              <p>
                <Text s={e[key]} />
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
