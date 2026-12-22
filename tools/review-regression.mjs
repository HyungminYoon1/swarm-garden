// Run each check with a fresh Playwright page at the app root.
import assert from "node:assert/strict";

export const checks = {
  async R05(page) {
    await page.locator("#separation").press("End");
    const erase = page.locator("#clear-record");
    await erase.click();
    const dialog = page.locator("dialog[open]");
    assert.ok(await dialog.isVisible(), "전체 삭제 확인");
    assert.equal(await dialog.locator("button:focus").innerText(), "취소");
    await page.keyboard.press("Escape");
    await page.reload();
    assert.equal(await page.locator("#separation").inputValue(), "3");
    await erase.click();
    await dialog.getByRole("button", { name: "전체 삭제" }).click();
    assert.ok(await erase.isDisabled(), "삭제할 항목이 남지 않음");
  },
  async R07(page) {
    await page.locator('#field').first().focus();
    await page.evaluate(() => {
      window.consumed = [];
      window.addEventListener("keydown", event => {
        if (event.key === "ArrowLeft" || event.code === "KeyR") window.consumed.push(event.defaultPrevented);
      });
    });
    await page.keyboard.press("Alt+ArrowLeft");
    await page.keyboard.press("Control+ArrowLeft");
    await page.keyboard.press("Meta+ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    assert.deepEqual(await page.evaluate(() => window.consumed), [false, false, false, true]);
  },
  async R16(page) {
    const links = page.locator('a[href="https://hyungminyoon1.github.io/web-lab/"]');
    assert.ok(await links.count() > 0);
    for (const link of await links.all()) {
      assert.equal(await link.getAttribute("target"), "_blank");
      assert.match(await link.getAttribute("rel"), /noopener/);
      assert.match(await link.getAttribute("aria-label"), /새 탭/);
    }
    const popup = page.waitForEvent("popup");
    await links.first().click();
    const gallery = await popup;
    await gallery.waitForURL("https://hyungminyoon1.github.io/web-lab/");
    assert.ok(await gallery.locator("#catalog-search").isVisible());
    assert.equal(await gallery.evaluate(() => window.opener), null);
    await gallery.close();
  },
};
