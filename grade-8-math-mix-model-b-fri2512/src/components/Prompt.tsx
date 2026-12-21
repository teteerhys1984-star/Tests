// نص المسألة والرسم فوق الطلب — كما في `Prompt` في `src/app/page.tsx`.
import { groups, type Item } from "../data/content";
import { Diagram, Text } from "./Math";

export function Prompt({ item }: { item: Item }) {
  return (
    <div className="prompt">
      {item.g >= 6 && <Diagram g={item.g} />}
      <div>
        <Text s={groups[item.g] ?? ""} />
        <h3>
          <Text s={item.prompt} />
        </h3>
      </div>
    </div>
  );
}
