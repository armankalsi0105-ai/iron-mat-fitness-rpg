// Interaction QA: unlocks the program, logs sets, completes a workout, and
// verifies the celebration flow + streak. Same setup as screenshot.mjs.
import { chromium } from 'playwright';
import fs from 'fs';

const OUT = '/tmp/shots-interact';
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on('pageerror', (err) => errors.push(String(err)));

// Pin program start to 3 days ago so logging is unlocked.
await page.addInitScript(() => {
  const d = new Date();
  d.setDate(d.getDate() - 3);
  const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  localStorage.setItem('iron_mat_program_start_v1', key);
});

await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
await page.waitForTimeout(2600);

await page.locator('nav button:has-text("workout")').click();
await page.waitForTimeout(800);

// Log the first available set
const s1 = page.locator('button:has-text("S1")').first();
await s1.scrollIntoViewIfNeeded();
await s1.click();
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT}/set-logged.png` });

// Check the first warm-up item if present
const warmup = page.locator('button:has(span:text-is("1"))').first();
if (await warmup.count()) {
  await warmup.scrollIntoViewIfNeeded();
  await warmup.click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/warmup-checked.png` });
}

// Finish all -> celebration modal
const finishAll = page.locator('button:has-text("Finish All")');
if (await finishAll.count()) {
  await finishAll.click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/celebration.png` });
  // dismiss any achievement/celebration modals
  for (const label of ['View Progress']) {
    const b = page.locator(`button:has-text("${label}")`).first();
    if (await b.count()) await b.click();
    await page.waitForTimeout(600);
  }
  await page.screenshot({ path: `${OUT}/after-complete.png` });
  for (let i = 0; i < 4; i++) {
    const keep = page.locator('button:has-text("Keep Grinding")').first();
    if (await keep.count()) {
      await keep.click();
      await page.waitForTimeout(500);
    }
  }
}

// Home should now show streak 1
await page.locator('nav button:has-text("home")').click();
await page.waitForTimeout(900);
await page.screenshot({ path: `${OUT}/home-after.png` });

console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
await browser.close();
