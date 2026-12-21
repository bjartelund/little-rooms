import { expect, test } from '@playwright/test';

// Runs against the production build (npm run build && npm run preview -- --port 5198).
test.use({ baseURL: 'http://localhost:5198' });

test('works offline after the first visit', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(async () => (await caches.keys()).length > 0 && (await (await caches.open((await caches.keys())[0])).keys()).length > 30);
  await page.reload(); // now controlled by the service worker
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByTestId('room')).toBeVisible();
  await page.getByTestId('tab-creatures').click();
  await page.locator('[data-testid=tray-sticker][data-id=frog-king]').click();
  await expect(page.getByTestId('placed')).toHaveCount(1);
  const loaded = await page.evaluate(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
  expect(loaded).toBe(true);
});
