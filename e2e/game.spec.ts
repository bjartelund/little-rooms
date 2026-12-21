import { expect, test, type Page, type Locator } from '@playwright/test';

const touch = (page: Page) => page.context().browser() && (test.info().project.use as any).hasTouch;

async function center(l: Locator) { const b = (await l.boundingBox())!; return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; }

/** pointer-agnostic drag: real touch events (via CDP) on touch projects, mouse otherwise. */
async function drag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }, opts: { hold?: number } = {}) {
  if (touch(page)) {
    const cdp = await page.context().newCDPSession(page);
    const pt = (p: { x: number; y: number }) => [{ x: p.x, y: p.y, id: 1 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(from) });
    if (opts.hold) await page.waitForTimeout(opts.hold);
    for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt({ x: from.x + (to.x - from.x) * i / 8, y: from.y + (to.y - from.y) * i / 8 }) });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await cdp.detach();
  } else {
    await page.mouse.move(from.x, from.y); await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 8 }); await page.mouse.up();
  }
}
async function tap(page: Page, l: Locator) { if (touch(page)) await l.tap(); else await l.click(); }

const placed = (page: Page) => page.getByTestId('placed');
async function roomRect(page: Page) { return (await page.getByTestId('room').boundingBox())!; }
async function frac(page: Page, l: Locator) { const r = await roomRect(page); const c = await center(l); return { x: (c.x - r.x) / r.width, y: (c.y - r.y) / r.height }; }

test.beforeEach(async ({ page }) => { await page.goto('/'); await page.evaluate(() => localStorage.clear()); await page.reload(); await expect(page.getByTestId('room')).toBeVisible(); });

test('tap a sticker to place it; copies are allowed', async ({ page }) => {
  const frog = page.locator('[data-testid=tray-sticker][data-id=strawberry-bed]');
  await tap(page, frog); await tap(page, frog); await tap(page, frog);
  await expect(placed(page)).toHaveCount(3);
  await expect(page.locator('[data-testid=placed][data-type=strawberry-bed]')).toHaveCount(3);
});

test('drag a sticker from the sheet to a chosen spot', async ({ page }) => {
  const s = page.locator('[data-testid=tray-sticker][data-id=strawberry-bed]');
  const r = await roomRect(page);
  const target = { x: r.x + r.width * 0.25, y: r.y + r.height * 0.7 };
  await drag(page, await center(s), target, { hold: 350 });
  await expect(placed(page)).toHaveCount(1);
  const f = await frac(page, placed(page).first());
  expect(f.x).toBeCloseTo(0.25, 1); expect(f.y).toBeCloseTo(0.7, 1);
});

test('move, resize, rotate, layer and delete', async ({ page }) => {
  await tap(page, page.locator('[data-testid=tray-sticker][data-id=strawberry-bed]'));
  await tap(page, page.getByTestId('tab-creatures'));
  await tap(page, page.locator('[data-testid=tray-sticker][data-id=frog-king]'));
  await expect(placed(page)).toHaveCount(2);
  const frog = placed(page).nth(1);
  await expect(page.getByTestId('selection')).toBeVisible();

  // move
  const before = await frac(page, frog);
  const c = await center(frog);
  await drag(page, c, { x: c.x - 120, y: c.y - 60 });
  const after = await frac(page, frog);
  expect(after.x).toBeLessThan(before.x - 0.03); expect(after.y).toBeLessThan(before.y - 0.03);

  // resize with the corner handle
  const w0 = (await frog.boundingBox())!.width;
  const h = await center(page.getByTestId('resize'));
  const cc = await center(frog);
  await drag(page, h, { x: cc.x + (h.x - cc.x) * 1.8, y: cc.y + (h.y - cc.y) * 1.8 });
  expect((await frog.boundingBox())!.width).toBeGreaterThan(w0 * 1.5);

  // rotate with the top handle (drag it to the right of the sticker => ~ +90deg)
  const rh = await center(page.getByTestId('rotate'));
  const cc2 = await center(frog);
  await drag(page, rh, { x: cc2.x + 150, y: cc2.y });
  const rot = await frog.evaluate((el) => (el as HTMLElement).style.transform);
  expect(rot).toMatch(/rotate\(\s*(8\d|9\d|7\d)(\.\d+)?deg\)/);

  // layering: frog starts on top; send it backward
  expect(await placed(page).nth(1).getAttribute('data-type')).toBe('frog-king');
  await page.getByTestId('backward').click();
  expect(await placed(page).nth(0).getAttribute('data-type')).toBe('frog-king');
  await page.getByTestId('forward').click();
  expect(await placed(page).nth(1).getAttribute('data-type')).toBe('frog-king');

  // delete
  await page.getByTestId('delete').click();
  await expect(placed(page)).toHaveCount(1);
});

test('stickers stay put relative to the room when the window resizes', async ({ page }) => {
  await tap(page, page.locator('[data-testid=tray-sticker][data-id=strawberry-bed]'));
  const before = await frac(page, placed(page).first());
  const vp = page.viewportSize()!;
  await page.setViewportSize({ width: Math.round(vp.width * 0.8), height: Math.round(vp.height * 0.85) });
  await page.waitForTimeout(150);
  const after = await frac(page, placed(page).first());
  expect(after.x).toBeCloseTo(before.x, 2); expect(after.y).toBeCloseTo(before.y, 2);
});

test('creation survives a refresh; reset asks first', async ({ page }) => {
  await tap(page, page.locator('[data-testid=tray-sticker][data-id=strawberry-bed]'));
  await tap(page, page.locator('[data-testid=tray-sticker][data-id=strawberry-bed]'));
  const f = await frac(page, placed(page).first());
  await page.waitForTimeout(400);
  await page.reload();
  await expect(placed(page)).toHaveCount(2);
  const g = await frac(page, placed(page).first());
  expect(g.x).toBeCloseTo(f.x, 2); expect(g.y).toBeCloseTo(f.y, 2);

  await page.getByTestId('reset').click();
  await page.getByTestId('reset-cancel').click();
  await expect(placed(page)).toHaveCount(2);
  await page.getByTestId('reset').click();
  await page.getByTestId('reset-confirm').click();
  await expect(placed(page)).toHaveCount(0);
  await page.waitForTimeout(400); await page.reload();
  await expect(placed(page)).toHaveCount(0);
});

test('undo and redo', async ({ page }) => {
  await tap(page, page.locator('[data-testid=tray-sticker][data-id=strawberry-bed]'));
  await page.getByTestId('undo').click();
  await expect(placed(page)).toHaveCount(0);
  await page.getByTestId('redo').click();
  await expect(placed(page)).toHaveCount(1);
});

test('a sticker cannot be lost off the edge of the room', async ({ page }) => {
  await tap(page, page.locator('[data-testid=tray-sticker][data-id=strawberry-bed]'));
  const c = await center(placed(page).first());
  const r = await roomRect(page);
  await drag(page, c, { x: r.x + r.width + 300, y: r.y - 300 });
  const f = await frac(page, placed(page).first());
  expect(f.x).toBeLessThanOrEqual(1); expect(f.y).toBeGreaterThanOrEqual(0);
});

test('save as picture downloads a PNG of the room', async ({ page }) => {
  await tap(page, page.locator('[data-testid=tray-sticker][data-id=strawberry-bed]'));
  await tap(page, page.locator('[data-testid=tray-sticker][data-id=strawberry-bed]'));
  const dl = page.waitForEvent('download');
  await page.getByTestId('save-picture').click();
  const d = await dl;
  expect(d.suggestedFilename()).toBe('mushroom-cottage.png');
  const path = await d.path();
  const fs = await import('node:fs');
  const buf = fs.readFileSync(path!);
  expect(buf.subarray(1, 4).toString()).toBe('PNG');
  expect(buf.length).toBeGreaterThan(100_000);
});
