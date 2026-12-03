import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('production assets load at a subpath with no external runtime requests', async ({ page }) => {
  const errors: string[] = [], external: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:42873/')) external.push(r.url()); });
  await page.goto('./');
  await expect(page).toHaveTitle('State Street Demo');
  await expect(page.getByRole('heading', { name: 'State Street Demo' })).toBeVisible();
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});
for (const size of [{ width: 1366, height: 768 }, { width: 1440, height: 900 }, { width: 768, height: 1024 }, { width: 375, height: 812 }, { width: 683, height: 384 }]) {
  test(`controls stay above frame and no horizontal overflow at ${size.width}`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('./');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const frame = await page.locator('.demo-frame').boundingBox();
    for (const control of await page.locator('header button, header [role="progressbar"]').all()) {
      const box = await control.boundingBox();
      expect(box!.y + box!.height).toBeLessThanOrEqual(frame!.y);
    }
    if (size.width >= 1366) {
      expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true);
      for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Next', exact: true }).click();
      await expect(page.getByText('2 readiness issues')).toBeInViewport();
      await expect(page.getByText('Missing evidence must be resolved before a decision.')).toBeInViewport();
    }
  });
}
test('keyboard tabs, evidence inspection, modal focus containment and return', async ({ page }) => {
  await page.goto('./');
  const tab = page.getByRole('tab', { name: /Mandate readiness/ });
  await tab.focus(); await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: /Change evidence/ })).toBeFocused();
  await expect(page.getByRole('tab', { name: /Change evidence/ })).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('End');
  await expect(page.getByRole('tab', { name: /Exception handoff/ })).toBeFocused();
  const evidence = page.getByRole('button', { name: /Resolution note SYN-EXC-E03/ });
  await evidence.focus(); await page.keyboard.press('Enter');
  await expect(evidence).toHaveAttribute('aria-pressed', 'true');
  const discuss = page.getByRole('button', { name: 'Let’s discuss', exact: true });
  await discuss.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.querySelector('dialog')!.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(discuss).toBeFocused();
});
test('play stops, replay restarts, reset and dialogs preserve deterministic behavior', async ({ page }) => {
  await page.clock.install();
  await page.goto('./');
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  for (let i = 0; i < 4; i++) await page.clock.fastForward(2500);
  await expect(page.getByRole('button', { name: 'Replay' })).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '5');
  await page.getByRole('button', { name: 'Replay' }).click();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.clock.fastForward(5000);
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByRole('button', { name: 'Context & sources' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2');
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
});
test('AA accessibility, statuses, reduced motion, and both dialogs', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  expect(await page.locator('button').first().evaluate(el => getComputedStyle(el).transitionDuration)).toBe('0s');
  for (const name of ['Mandate readiness', 'Change evidence', 'Exception handoff']) {
    await page.getByRole('tab', { name: new RegExp(name) }).click();
    for (const option of await page.getByLabel('SYNTHETIC CASE').locator('option').all()) {
      await page.getByLabel('SYNTHETIC CASE').selectOption((await option.getAttribute('value'))!);
      for (let stage = 0; stage < 5; stage++) {
        expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
        if (stage < 4) await page.getByRole('button', { name: 'Next', exact: true }).click();
      }
    }
  }
  for (const name of ['Let’s discuss', 'Context & sources']) {
    await page.getByRole('button', { name, exact: true }).click();
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
    await page.keyboard.press('Escape');
  }
});
