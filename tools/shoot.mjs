import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";

const [, , name = "home", widthArg = "1440", heightArg = "1000", path = "/"] =
  process.argv;

const width = Number(widthArg);
const height = Number(heightArg);

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--hide-scrollbars"],
});

const page = await browser.newPage({
  viewport: { width, height },
  deviceScaleFactor: 1,
});

const errors = [];
page.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text());
});
page.on("pageerror", (error) => errors.push(error.message));

await page.goto(`http://localhost:3210${path}`, {
  waitUntil: "load",
  timeout: 60000,
});
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1400);

await mkdir("tools/shots", { recursive: true });
await page.screenshot({ path: `tools/shots/${name}-viewport.png` });

// Прокручиваем страницу, чтобы сработали whileInView-анимации,
// затем возвращаемся наверх для честного full-page скриншота.
const pageHeight = await page.evaluate(() => document.body.scrollHeight);
for (let y = 0; y < pageHeight; y += Math.round(height * 0.7)) {
  await page.evaluate((position) => window.scrollTo(0, position), y);
  await page.waitForTimeout(350);
}
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await page.waitForTimeout(450);
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(700);

await page.screenshot({
  path: `tools/shots/${name}-full.png`,
  fullPage: true,
});

console.log(
  JSON.stringify(
    {
      title: await page.title(),
      errors,
      text: (await page.locator("body").innerText()).slice(0, 500),
    },
    null,
    2,
  ),
);

await browser.close();
