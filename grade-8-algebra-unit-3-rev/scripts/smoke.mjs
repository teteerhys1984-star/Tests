const store = () => {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    clear: () => m.clear(),
  };
};

globalThis.localStorage = store();
globalThis.sessionStorage = store();
globalThis.window = {
  location: { hash: "" },
  addEventListener() {},
  removeEventListener() {},
  scrollTo() {},
  confirm: () => false,
  print() {},
};
globalThis.document = {
  createElement: () => ({ style: {}, click() {}, remove() {} }),
  body: { appendChild() {} },
};

const { renderScreens } = await (await import("node:module")).createRequire(import.meta.url)("./smoke-app.cjs");

let fails = 0;
const screens = renderScreens();
for (const [name, html] of Object.entries(screens)) {
  const ok = typeof html === "string" && html.length > 400;
  const stripped = html.replace(/data:image\/[a-z+]+;base64,[A-Za-z0-9+/=]+/g, "");
  const bad = /undefined|\[object Object\]|NaN/.test(stripped);
  if (ok && !bad) console.log(`  ✓ ${name}: ${html.length} حرف`);
  else {
    fails++;
    console.log(`  ✗ ${name}: طول=${html.length} مشكلة=${bad}`);
  }
}

// فحص: لا يظهر أي مفتاح إجابة في شاشتي الاختبار
const leakKeys = ["9^6", "5^6", "4^6", "2x^2", "11^{10}", "6^{12}"];
for (const screen of ["intro", "test", "testProblem"]) {
  const html = screens[screen];
  const leaked = leakKeys.filter((k) => html.includes(k));
  if (leaked.length) {
    fails++;
    console.log(`  ✗ تسريب إجابات في ${screen}: ${leaked.join(", ")}`);
  } else console.log(`  ✓ ${screen}: بلا إظهار لمفتاح الإجابة`);
}

// فحص: وجود عناصر واجهة أساسية
const need = {
  test: ["تسليم الاختبار", "ورقة الإجابة", "katex"],
  results: ["تنزيل تقرير كامل (TXT)", "خطوات الحل النموذجية", "katex"],
  teacherLocked: ["منطقة المعلم", "كلمة المرور"],
  teacherUnlocked: ["مفتاح الإجابة", "توزيع العلامات"],
  intro: ["اسم الطالب", "بدء الاختبار"],
};
for (const [screen, keys] of Object.entries(need)) {
  const missing = keys.filter((k) => !screens[screen].includes(k));
  if (missing.length) {
    fails++;
    console.log(`  ✗ ${screen} ينقصه: ${missing.join(", ")}`);
  } else console.log(`  ✓ ${screen}: كل العناصر موجودة`);
}

console.log(fails === 0 ? "\n✅ فحص العرض نجح" : `\n❌ فشل ${fails} فحصاً`);
process.exit(fails ? 1 : 0);
