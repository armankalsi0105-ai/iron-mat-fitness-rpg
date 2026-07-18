// Visual QA: screenshots every tab at mobile viewport.
// Usage: npm i --no-save playwright && npx playwright install chromium
//        npm run dev (in another terminal), then: node scripts/screenshot.mjs
import { chromium } from 'playwright';
import fs from 'fs';

const OUT = process.env.SHOT_DIR || '/tmp/shots';
fs.mkdirSync(OUT, { recursive: true });

const tabs = ['home', 'workout', 'metrics', 'calendar', 'profile'];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

const errors = [];
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(msg.text());
});
page.on('pageerror', (err) => errors.push(String(err)));

await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
await page.waitForTimeout(2600); // welcome splash

for (const tab of tabs) {
  const btn = page.locator(`nav button:has-text("${tab}")`).first();
  if (await btn.count()) await btn.click();
  await page.waitForTimeout(900);
  // viewport-sized shots at each scroll position
  const height = await page.evaluate(() => document.body.scrollHeight);
  let i = 0;
  for (let y = 0; y < height && i < 6; y += 780, i++) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${OUT}/${tab}-${i}.png` });
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  console.log(`shot: ${tab} (${i} segments)`);
}

if (errors.length) {
  console.log('CONSOLE ERRORS:');
  errors.forEach((e) => console.log(' -', e.slice(0, 300)));
} else {
  console.log('no console errors');
}
await browser.close();
