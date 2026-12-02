import { test, expect } from '@playwright/test';

test('record workout syncs Profile heatmap, Analytics Week, Fuel minutes, and Home Today strip', async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await page.goto('/');

  // 1. Read initial Home Today strip summary
  const todaySummary = page.locator('button', { hasText: 'Today' }).first();
  await expect(todaySummary).toBeVisible();
  const initialSummaryText = (await todaySummary.textContent()) ?? '';
  const initialMatch = initialSummaryText.match(/(\d+)\s+session/);
  const initialSessions = initialMatch ? parseInt(initialMatch[1], 10) : 0;

  // 2. Navigate to Workout tab and record a new Run
  await page.getByRole('button', { name: 'Workout', exact: true }).click();
  await page.getByRole('button', { name: /Start Run/i }).click();
  await page.getByRole('button', { name: 'Start', exact: true }).click();

  // Let the live timer tick for ~1.5s
  await page.waitForTimeout(1600);
  await page.getByRole('button', { name: /Pause/i }).click();
  await page.getByRole('button', { name: 'Finish', exact: true }).click();

  // Give it a recognizable title on S7 Save screen and save
  const titleInput = page.locator('#activity-title-input');
  await expect(titleInput).toBeVisible();
  await titleInput.fill('E2E Smoke Run');
  await page.getByRole('button', { name: /Save activity/i }).click();

  // Verify Saved screen appears
  await expect(page.getByText('E2E Smoke Run')).toBeVisible();
  await page.getByRole('button', { name: 'Done', exact: true }).click();

  // 3. Assert Profile 28-Day Activity Map updates for today
  await page.getByRole('button', { name: 'Profile', exact: true }).click();
  await expect(page.getByText('28-Day Activity Map')).toBeVisible();
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const todayCell = page.locator(`[title^="${todayKey}:"]`);
  await expect(todayCell).toBeVisible();
  await expect(todayCell).toHaveAttribute('title', /\(1 sessions\)|\(2 sessions\)|\(\d+ sessions\)/);
  const titleAttr = (await todayCell.getAttribute('title')) ?? '';
  expect(titleAttr).not.toContain('(0 sessions)');

  // 4. Assert Analytics Week shows the newly saved workout
  await page.getByRole('button', { name: 'Workout', exact: true }).click();
  await page.getByRole('button', { name: 'Analytics' }).click();
  await expect(page.getByText('Training Minutes')).toBeVisible();
  await expect(page.getByText('E2E Smoke Run')).toBeVisible();
  await page.getByRole('button', { name: 'Go back' }).click();

  // 5. Assert Fuel session minutes updated (15m for <15m newly recorded session)
  await page.getByRole('button', { name: 'Nutrition', exact: true }).click();
  const skipOnboarding = page.getByRole('button', { name: /Skip to Today/i });
  await skipOnboarding.waitFor({ state: 'visible', timeout: 4000 }).catch(() => {});
  if (await skipOnboarding.isVisible().catch(() => false)) {
    await skipOnboarding.click();
  }
  await expect(page.getByText('15m', { exact: true })).toBeVisible();

  // 6. Assert Home Today strip updated
  await page.getByRole('button', { name: 'Home', exact: true }).click();
  const updatedSummaryText = (await todaySummary.textContent()) ?? '';
  const updatedMatch = updatedSummaryText.match(/(\d+)\s+session/);
  const updatedSessions = updatedMatch ? parseInt(updatedMatch[1], 10) : 0;
  expect(updatedSessions).toBeGreaterThan(initialSessions);
  expect(updatedSummaryText).toMatch(/[1-9]\d*d streak/);

  expect(consoleErrors).toEqual([]);
});
