const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ executablePath: "/tmp/chromium", args: ["--no-sandbox","--headless=new","--disable-gpu"] });
  const url = "http://localhost:4173/";
  const errors = [];
  async function run(tag, vp) {
    const ctx = await b.newContext({ viewport: vp });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(tag + " " + e));
    p.on("console", (m) => m.type()==="error" && errors.push(tag+" console "+m.text()));
    await p.goto(url);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `/tmp/${tag}-home.png`, fullPage: true });
    await p.fill("#student", "سارة أحمد");
    await p.click(".start");
    const jumpTo = async (n) => {
      // click branch via group & branch buttons: use next button n times is slow; evaluate localStorage instead
      await p.evaluate((n) => { const d = JSON.parse(localStorage.getItem("g5u2:draft")); d.i = n; localStorage.setItem("g5u2:draft", JSON.stringify(d)); }, n);
      await p.reload(); await p.evaluate(() => document.fonts.ready);
    };
    for (const n of [0, 6, 10, 13, 16, 18, 20, 21, 22, 24, 25, 28]) {
      await jumpTo(n);
      await p.screenshot({ path: `/tmp/${tag}-q${n + 1}.png`, fullPage: true });
      const ov = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
      if (ov) errors.push(tag + " overflow at q" + (n + 1));
    }
    await ctx.close();
  }
  await run("d", { width: 1440, height: 900 });
  await run("m", { width: 390, height: 844 });
  await run("t", { width: 820, height: 1180 });
  console.log("errors:", errors);
  await b.close();
})();
