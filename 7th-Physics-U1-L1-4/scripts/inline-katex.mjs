/**
 * يُحوّل ملف KaTeX CSS إلى نسخة خالية من الملفات الخارجية:
 * يستبدل كل ملفات الخطوط (woff2/woff/ttf) بـ data URI مضمّنة داخل الملف،
 * حتى تعمل المعادلات والرموز العلمية دون أي طلب شبكة خارجي.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const cssPath = path.join(root, "node_modules/katex/dist/katex.min.css");
const fontDir = path.join(root, "node_modules/katex/dist/fonts");
const outDir = path.join(root, "src/assets");
const outPath = path.join(outDir, "katex.css");

if (!fs.existsSync(cssPath)) {
  console.error("[inline-katex] katex.min.css not found at", cssPath);
  process.exit(1);
}

let css = fs.readFileSync(cssPath, "utf8");
let count = 0;

// يتوقف عند أول ; أو } حتى لا يبتلع القواعد التالية
css = css.replace(/src:url\(fonts\/([\w.-]+\.woff2)\)[\s\S]*?([;}])/g, (match, file, terminator) => {
  const p = path.join(fontDir, file);
  if (!fs.existsSync(p)) return match;
  const b64 = fs.readFileSync(p).toString("base64");
  count++;
  return `src:url(data:font/woff2;base64,${b64}) format("woff2")${terminator}`;
});

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outPath, css, "utf8");

const kb = (n) => (n / 1024).toFixed(0) + " KB";
console.log(`[inline-katex] inlined ${count} fonts -> ${outPath} (${kb(fs.statSync(outPath).size)})`);
