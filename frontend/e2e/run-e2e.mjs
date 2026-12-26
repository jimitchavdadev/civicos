import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '/home/zoro/Roger/Projects/All-Stack/Urban/civicos/frontend/node_modules/playwright/index.mjs';

const BASE_URL = process.env.E2E_WEB_URL || 'http://localhost:13101';
const OUT_DIR = path.resolve(process.cwd(), '../test-results');
fs.mkdirSync(OUT_DIR, { recursive: true });

const browser = await chromium.launch({
  executablePath: '/home/zoro/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome',
  args: ['--no-sandbox', '--disable-gpu'],
});

const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const consoleErrors = [];
const pageErrors = [];
page.on('console', (m) => {
  if (m.type() === 'error') consoleErrors.push(m.text());
});
page.on('pageerror', (e) => pageErrors.push(e.message));

try {
  // 1. Public home page
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: /Report civic issues/i }).waitFor();

  // 2. Submit public request
  await page.getByRole('link', { name: /Submit Public Request/i }).click();
  await page.getByLabel('Issue Summary').fill('E2E Streetlight outage at Civic Plaza');
  await page.getByLabel('Category').selectOption('LIGHTING');
  await page.getByLabel('Urgency / Severity').selectOption('HIGH');
  await page.getByLabel('Detailed Description').fill('Two corner streetlights have been dark for 48 hours.');
  await page.getByLabel('Street Address').fill('200 Larkin St');
  await page.getByLabel('Your Name').fill('Playwright Resident');
  await page.getByLabel('Email (for updates)').fill('pw@example.org');
  await page.getByRole('button', { name: /Submit Public Service Request/i }).click();
  await page.getByText('Request Submitted & Routed').waitFor();

  const codeText = (await page.locator('p.font-mono.text-2xl').textContent())?.trim() || '';
  assert.match(codeText, /^CIV-\d{4}-\d{4}$/);

  // 3. Track case & reload
  await page.getByRole('link', { name: /Track This Case/i }).click();
  await page.getByText('E2E Streetlight outage at Civic Plaza').waitFor();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByText('E2E Streetlight outage at Civic Plaza').waitFor();

  // 4. Triage Officer login & Operations console
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /Triage Officer/i }).click();
  await page.waitForURL(/\/operations/);
  await page.getByText(codeText).first().waitFor();

  // 5. Analytics page
  await page.goto(`${BASE_URL}/analytics`, { waitUntil: 'domcontentloaded' });
  await page.locator('h1').first().waitFor();

  // 6. Contractor login & queue
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /Apex Contractor/i }).click();
  await page.waitForURL(/\/contractor/);
  await page.locator('h1').first().waitFor();

  // 7. Responsive checks on home + operations
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  for (const vp of [
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'mobile', width: 375, height: 812 },
  ]) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.waitForTimeout(150);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(overflow, false, `Horizontal overflow detected at ${vp.name} (${vp.width}px)`);
    await page.screenshot({ path: path.join(OUT_DIR, `civicos-${vp.name}.png`), fullPage: true });
  }

  // Filter out external OSM map tile network errors if offline
  const appConsoleErrors = consoleErrors.filter((e) => !e.includes('tile.openstreetmap.org'));
  assert.deepEqual(appConsoleErrors, [], `Console errors: ${appConsoleErrors.join('; ')}`);
  assert.deepEqual(pageErrors, [], `Page errors: ${pageErrors.join('; ')}`);
  console.log('CIVICOS E2E PASSED (desktop, tablet, mobile, citizen report, track, operations, analytics, contractor, zero app console errors)');
} finally {
  await browser.close();
}
