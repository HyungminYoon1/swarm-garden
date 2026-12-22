// Playwright checks. Supply a fresh page at the app root for each case.
import assert from "node:assert/strict";

export const checks = {
  async W01(page) {
    const stale = await page.context().newPage();
    await stale.goto(page.url());
    await page.bringToFront();
    for (const [id, steps] of [['separation', 2], ['alignment', 15], ['cohesion', 20]]) {
      const control = page.locator('#' + id);
      await control.press('Home');
      for (let i = 0; i < steps; i++) await control.press('ArrowRight');
    }
    await page.locator('#vision').press('End');
    for (let i = 0; i < 2; i++) await page.locator('#vision').press('ArrowLeft');
    const field = page.locator('#field');
    for (const [index, x] of [340, 550, 770].entries()) {
      await field.scrollIntoViewIfNeeded();
      const b = await field.boundingBox();
      await page.mouse.click(b.x + b.width * x / 960, b.y + b.height * (index === 1 ? 307 : 293) / 600);
      if (!index) await page.locator('#play').click();
      const status = index === 2 ? '성공' : (index + 2) + '번 집결지로 이동';
      await page.waitForFunction(expected =>
        document.querySelector('#mission-status').textContent.includes(expected),
        status, { polling: 'raf', timeout: 48000 });
    }
    await page.reload();
    await page.locator('#saved-status').filter({ hasText: '1 / 3' }).waitFor();
    await stale.bringToFront();
    await stale.locator('#separation').press('End');
    await page.bringToFront();
    await page.reload();
    assert.match(await page.locator('#saved-status').innerText(), /1 \/ 3/);
    assert.match(await page.locator('#recent-runs').innerText(), /성공/);
    assert.equal(await page.locator('#alignment').inputValue(), '1.5');
    assert.equal(await page.locator('#separation').inputValue(), '3');
    await page.locator('#clear-record').click(); await page.locator("dialog[open] button").last().click();
    await stale.locator('#alignment').press('End');
    await page.reload();
    assert.match(await page.locator('#saved-status').innerText(), /0 \/ 3/);
    assert.equal(await page.locator('#recent-runs li').count(), 0);
  }
};
