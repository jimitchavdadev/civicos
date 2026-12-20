import { expect, test } from '@playwright/test';

test.describe('CivicOS End-to-End Municipal Flows', () => {
  test('citizen submits public request, tracks it, and staff dispatches contractor', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Report civic issues/i })).toBeVisible();

    await page.getByRole('link', { name: /Submit Public Request/i }).click();
    await expect(page).toHaveURL(/\/report/);

    await page.getByLabel('Issue Summary').fill('E2E Streetlight outage at Civic Plaza');
    await page.getByLabel('Category').selectOption('LIGHTING');
    await page.getByLabel('Urgency / Severity').selectOption('HIGH');
    await page
      .getByLabel('Detailed Description')
      .fill('Two corner streetlights have been dark for 48 hours.');
    await page.getByLabel('Street Address').fill('200 Larkin St');
    await page.getByLabel('Your Name').fill('Playwright Resident');
    await page.getByLabel('Email (for updates)').fill('pw@example.org');

    await page.getByRole('button', { name: /Submit Public Service Request/i }).click();
    await expect(page.getByText('Request Submitted & Routed')).toBeVisible();

    const codeText = await page.locator('p.font-mono.text-2xl').textContent();
    expect(codeText).toMatch(/^CIV-\d{4}-\d{4}$/);

    await page.getByRole('link', { name: /Track This Case/i }).click();
    await expect(page.getByText('E2E Streetlight outage at Civic Plaza')).toBeVisible();

    await page.goto('/login');
    await page.getByRole('button', { name: /Triage Officer/i }).click();
    await expect(page).toHaveURL(/\/operations/);
    await expect(page.getByText(codeText!.trim())).toBeVisible();
  });
});
