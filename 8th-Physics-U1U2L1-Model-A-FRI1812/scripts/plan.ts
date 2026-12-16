import { writeFileSync } from 'node:fs';
import { QUESTIONS, KEYS } from '../src/data/exam';
import { toPlain } from '../src/lib/math';
const plan: any[] = [];
for (const q of QUESTIONS) for (const p of q.parts) for (const f of p.fields) {
  const k = KEYS[p.id].fields[f.id] as any;
  const e: any = { q: q.no, part: p.id, field: f.id, type: f.type };
  if (f.type === 'choice') e.index = f.options.findIndex((o) => o.k === k.answer);
  if (f.type === 'num') { const u = f.units?.[0]; e.value = String(+(k.answer / (u?.f ?? 1)).toPrecision(8)); e.unit = u?.u; }
  if (f.type === 'text') e.text = k.model.replace(/\$/g, '');
  if (f.type === 'order') e.order = k.correct.map((c: string) => toPlain(f.items.find((i) => i.k === c)!.t));
  plan.push(e);
}
writeFileSync('/tmp/plan.json', JSON.stringify(plan));
console.log(plan.length, 'fields');
