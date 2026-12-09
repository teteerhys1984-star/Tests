/**
 * يُضمّن ملفات خطوط KaTeX (woff2) داخل ملف CSS واحد بصيغة base64.
 * السبب: مخرجات المشروع تُبنى في ملف index.html واحد (vite-plugin-singlefile)،
 * فلا يمكن الاعتماد على ملفات خطوط منفصلة أثناء التشغيل.
 *
 * الاستخدام: node scripts/inline-katex-fonts.mjs
 * المُخرَج:  src/styles/katex.css
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

const katexDir = join(root, "node_modules", "katex", "dist");
const cssPath = join(katexDir, "katex.min.css");
const fontsDir = join(katexDir, "fonts");

if (!existsSync(cssPath)) {
  console.error("× لم يُعثر على katex.min.css — شغّل npm install أولاً.");
  process.exit(1);
}

let css = readFileSync(cssPath, "utf8");

const urlRe = /url\(\s*(?:"|')?fonts\/([A-Za-z0-9_-]+\.woff2)(?:"|')?\s*\)(?:\s*,\s*url\(\s*(?:"|')?fonts\/[A-Za-z0-9_-]+\.(?:woff|ttf)(?:"|')?\s*\)(?:\s*format\("(?:woff|truetype)"\))?)*?/g;

let count = 0;
let missing = 0;

css = css.replace(urlRe, (_m, file) => {
  const p = join(fontsDir, file);
  if (!existsSync(p)) {
    missing += 1;
    return "";
  }
  const b64 = readFileSync(p).toString("base64");
  count += 1;
  return `url(data:font/woff2;base64,${b64}) format("woff2")`;
});

// أي url متبقٍّ لم يُعالَج (صيغ أخرى) نُسقطه كي لا يبحث المتصفح عن ملف خارجي.
css = css.replace(/url\(\s*(?:"|')?fonts\/[^)]+\)/g, () => {
  missing += 1;
  return "url(about:blank)";
});

const outDir = join(root, "src", "styles");
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "katex.css");

const banner = `/* مولَّد مغلّفاً يدويًا — لا تحرّره يدويًا.\n   المصدر: node_modules/katex/dist/katex.min.css\n   الخطوط مضمّنة داخل base64 كي تعمل داخل ملف HTML واحد. */\n`;
writeFileSync(outPath, banner + css, "utf8");

const kb = (readFileSync(outPath).length / 1024).toFixed(0);
console.log(`✓ تمت معالجة ${count} ملف خط (woff2). حجم الملف: ${kb} كيلوبايت.`);
if (missing) console.log(`! مراجع مفقودة أُسقطت: ${missing}`);
