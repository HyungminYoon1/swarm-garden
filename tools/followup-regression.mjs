// Run each check from the app root in a fresh Playwright browser context.
import assert from "node:assert/strict";

export const checks = {
  async N08(page) {
    const other = await page.context().newPage();
    await other.goto(page.url());
    await page.locator("#separation").press("End");
    await other.bringToFront();
    await other.locator("#alignment").press("Home");
    const values = () => other.evaluate(() => ["separation","alignment"].map(id => document.getElementById(id).value));
    assert.deepEqual(await values(), ["3","0"]);
    await other.reload();
    assert.deepEqual(await values(), ["3","0"]);
    assert.equal(await page.locator("#alignment").inputValue(), "0");
  },
};
