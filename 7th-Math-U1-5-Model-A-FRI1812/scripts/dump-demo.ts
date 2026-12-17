import { QUESTIONS } from "../src/data/index";
import { writeFileSync } from "fs";
const a: Record<string, unknown> = {};
QUESTIONS.forEach((q) => q.parts.forEach((p) => (a[p.id] = p.kind === "choice" ? p.correct : p.demo)));
writeFileSync("/tmp/demo.json", JSON.stringify(a));
console.log(Object.keys(a).length);
