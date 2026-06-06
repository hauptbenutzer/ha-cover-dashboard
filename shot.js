const path = require("path");
const puppeteer = require("puppeteer-core");
const chromium = require("@sparticuz/chromium").default;

(async () => {
  const exe = await chromium.executablePath();
  console.log("chromium:", exe);

  const browser = await puppeteer.launch({
    args: [...chromium.args, "--no-sandbox", "--disable-gpu"],
    executablePath: exe,
    headless: "shell",
  });

  const fileUrl = "file://" + path.resolve(__dirname, "index.html");
  const shots = [
    { name: "shot-light-iphone.png", theme: "light", w: 390, h: 844 },
    { name: "shot-dark-iphone.png", theme: "dark", w: 390, h: 844 },
  ];

  for (const s of shots) {
    const page = await browser.newPage();
    await page.setViewport({ width: s.w, height: s.h, deviceScaleFactor: 2 });
    await page.goto(fileUrl, { waitUntil: "networkidle0" });
    await page.evaluate((theme) => {
      document.documentElement.setAttribute("data-theme", theme);
    }, s.theme);
    await new Promise((r) => setTimeout(r, 250));
    await page.screenshot({ path: s.name, fullPage: true });
    console.log("wrote", s.name);
    await page.close();
  }

  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
