// Run each check on a freshly loaded app in an isolated Playwright context.
import assert from "node:assert/strict";

export const checks = {
  async U10(page) {
    await page.click("#field");
    await page.click("#play");
    await page.waitForFunction(() => parseFloat(document.querySelector("#time-left").innerText)<64.9);
    await page.click("#play");
    const progress = () => page.locator("#time-left,#beacon-state").allTextContents();
    const before = await progress();
    assert(before.some(text=>text.includes("켜짐")));
    page.once("dialog", d=>d.dismiss());
    await page.locator("#seed-input").press("Enter");
    assert.deepEqual(await progress(),before);
    page.once("dialog", d=>d.accept());
    await page.locator("#seed-input").press("Enter");
    assert.match(await page.innerText("#beacon-state"),/꺼짐/);
  },
  async R09(page) {
    await page.click("[data-preset=school]");
    const trigger = page.locator("#clear-record");
    for (const escape of [true,false]) {
      // Touch activation on WebKit can leave focus on the previous control.
      await trigger.evaluate(el => { document.activeElement.blur(); el.click(); });
      const dialog = page.locator("dialog[open]");
      await dialog.waitFor();
      if (escape) await page.keyboard.press("Escape");
      else await dialog.getByRole("button",{name:"취소",exact:true}).click();
      await dialog.waitFor({state:"detached"});
      assert.equal(await trigger.evaluate(el => document.activeElement === el), true);
      assert.equal(await trigger.isEnabled(),true);
    }
  },
  async K10(page) {
    await page.click("#field");
    await page.click("#play");
    await page.waitForFunction(() => !document.querySelector("#time-left").textContent.startsWith("65"));
    await page.click("#play");
    const state = () => page.locator("#time-left,#mission-status,#budget-left,#beacon-state,#play").allTextContents();
    const paused = await state();
    await page.click("[data-experience=lab]");
    await page.press("#alignment","ArrowRight");
    await page.click("[data-experience=funnel]");
    assert.deepEqual(await state(),paused);
    await page.click("#retake");
    assert.equal(await page.innerText("#time-left"), "65.0초");
  },
  async J10(page) {
    await page.locator("#separation").press("ArrowRight");
    await page.click("#play");
    await page.waitForFunction(() => document.querySelector("#time-left").textContent !== "65.0초");
    await page.click("#play");
    const paused = await page.innerText("#time-left");
    await page.click("#clear-record");
    assert.match(await page.innerText("#removal-question"), /현재.*(임무|미션).*처음/);
    await page.getByRole("button",{name:"취소",exact:true}).click();
    assert.equal(await page.innerText("#time-left"), paused);
    await page.click("#clear-record");
    await page.getByRole("button",{name:"전체 삭제",exact:true}).click();
    assert.equal(await page.innerText("#time-left"), "65.0초");
  },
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
