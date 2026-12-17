import { chromium } from "playwright-core";

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--hide-scrollbars"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
await page.goto("http://localhost:3210/", { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(800);
await page.locator("#shelf").scrollIntoViewIfNeeded();
await page.waitForTimeout(500);

const ticks = await page.getByRole("button", { name: /^Перейти к тайтлу/ }).all();
console.log(`ticks: ${ticks.length}`);

for (let index = 0; index < ticks.length; index += 1) {
  await ticks[index].click();
  await page.waitForTimeout(900);
  const label = await page.locator("article[data-active]").getAttribute("aria-label");
  await page.locator("article[data-active]").screenshot({
    path: `tools/shots/cover-${String(index + 1).padStart(2, "0")}.png`,
  });
  console.log(index + 1, label);
}

await browser.close();
