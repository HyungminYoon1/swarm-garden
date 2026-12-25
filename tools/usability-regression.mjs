// Run each check on a freshly loaded app in an isolated Playwright context.
import assert from "node:assert/strict";

export const checks = {
  async H07(page) {
    await page.fill("#seed-input", "123");
    await page.click("#seed-apply");
    await page.click("#field");
    await page.click("#play");
    await page.waitForFunction(() => !document.querySelector("#time-left").textContent.startsWith("65"));
    await page.click("#play");
    const state = () => page.locator("#time-left, #mission-status, #beacon-state, #play").allTextContents();
    const before = await state();
    await page.click('[data-experience="funnel"]');
    assert.deepEqual(await state(), before);
    await page.click('[data-experience="lab"]');
    assert.equal(await page.getAttribute('[data-experience="lab"]', "aria-pressed"), "true");
  },
  async I08(page) {
    const input = page.locator("#seed-input");
    const original = await page.innerText("#seed");
    await input.fill("4764321");
    await page.locator("#alignment").press("ArrowRight");
    assert.equal(await input.inputValue(), "4764321");
    assert.equal(await page.innerText("#seed"), original);
    await input.press("Enter");
    assert.match(await page.innerText("#seed"), /4764321/);
    await page.click("#reset");
    assert.equal(await input.inputValue(), "4764322");
  },
};
