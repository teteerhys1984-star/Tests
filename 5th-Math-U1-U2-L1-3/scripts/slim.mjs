import { readFileSync, writeFileSync, copyFileSync } from "node:fs";

const path = "dist/index.html";
let html = readFileSync(path, "utf8");
const before = html.length;

// إزالة صيغ الخطوط المكررة (woff و ttf) والإبقاء على woff2 فقط — كل المتصفحات الحديثة تدعمها
html = html.replace(/,?\s*url\(data:font\/woff;base64,[A-Za-z0-9+/=]+\)\s*format\(["']?woff["']?\)/g, "");
html = html.replace(/,?\s*url\(data:font\/ttf;base64,[A-Za-z0-9+/=]+\)\s*format\(["']?truetype["']?\)/g, "");

writeFileSync(path, html);
copyFileSync(path, "dist/math-exam-grade5.html");

const after = html.length;
console.log(`slim: ${(before / 1e6).toFixed(2)}MB -> ${(after / 1e6).toFixed(2)}MB`);

// تأكد من عدم وجود موارد خارجية محمّلة (روابط http تُستخدم كنص فقط مسموحة)
const externalLoads = [...html.matchAll(/(?:src|href)=["'](https?:\/\/[^"']+)["']/g)].map((m) => m[1]);
const resourceLoads = externalLoads.filter((u) => !u.includes("wa.me"));
console.log("external resource loads (should be empty):", resourceLoads);
console.log("standalone copies: dist/index.html , dist/math-exam-grade5.html");
