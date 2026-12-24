import { expect, type Page, test } from "@playwright/test";

/** Records every text the sim sends to its aria-live elements, which are cleared soon after. */
async function recordAnnouncements(page: Page): Promise<() => Promise<string[]>> {
  await page.evaluate(() => {
    const heard: string[] = [];
    Object.assign(globalThis, { heard });
    new MutationObserver((mutations) => {
      for (const { target } of mutations) {
        const element = target instanceof Element ? target : target.parentElement;
        const text = element?.closest("[aria-live]")?.textContent;
        if (text) {
          heard.push(text);
        }
      }
    }).observe(document.body, { childList: true, characterData: true, subtree: true });
  });
  return () => page.evaluate(() => (globalThis as unknown as { heard: string[] }).heard);
}

for (const { screen, controls } of [
  { screen: 1, controls: [{ name: "Curve point", key: "ArrowRight", increases: true }] },
  { screen: 2, controls: [{ name: "Water surface", key: "ArrowUp", increases: true }] },
  {
    screen: 3,
    controls: [
      { name: "Foot of the ladder", key: "ArrowRight", increases: true },
      { name: "Top of the ladder", key: "ArrowUp", increases: false },
    ],
  },
  { screen: 4, controls: [{ name: "Oil slick edge", key: "ArrowRight", increases: true }] },
]) {
  test(`screen ${screen} exposes its picture handles in the tab order`, async ({ page }) => {
    await page.goto(`/?ea&screens=${screen}`);
    const measurement = page.getByRole("slider", { name: /^Measurement / });
    for (const { name, key, increases } of controls) {
      const handle = page.getByText(name, { exact: true });
      await handle.focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      await expect(handle).toBeFocused();
      const initial = Number(await measurement.getAttribute("aria-valuenow"));
      await page.keyboard.press(key);
      const next = Number(await measurement.getAttribute("aria-valuenow"));
      expect(increases ? next - initial : initial - next).toBeGreaterThan(0);
      await expect(handle).toBeFocused();
    }
  });
}

test("a prediction and the derivation are read in the screen description", async ({ page }) => {
  await page.goto("/?ea&screens=2");
  await page.getByRole("button", { name: "Smaller", exact: true }).press("Enter");
  await expect(page.getByText(/Right\. Here \|dh\/dt\| shrinks as h grows\./).first()).toBeAttached();
  const next = page.getByRole("button", { name: "Next step", exact: true });
  for (let i = 0; i < 4; i++) {
    await next.press("Enter");
  }
  await expect(page.getByText(/dh\/dt = 0\.2387 m\/s/).first()).toBeAttached();
});

test("a keyboard move of a handle is announced once the key settles", async ({ page }) => {
  await page.goto("/?ea&screens=3");
  const foot = page.getByText("Foot of the ladder", { exact: true });
  await foot.focus();
  const heard = await recordAnnouncements(page);
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("ArrowRight");
  }
  await expect.poll(async () => (await heard()).at(-1)).toBe("x = 3.24 m, y = 3.81 m, dy/dt = -0.4254 m/s");
  // The first press may be spoken at once; the rest are merged.
  expect((await heard()).length).toBeLessThanOrEqual(2);
});

test("every prediction is answered, also when the verdict repeats", async ({ page }) => {
  await page.goto("/?ea&screens=1");
  const heard = await recordAnnouncements(page);
  const smaller = page.getByRole("button", { name: "Smaller", exact: true });
  const same = page.getByRole("button", { name: "The same", exact: true });
  await smaller.press("Enter");
  await expect(smaller).toHaveAttribute("aria-pressed", "true");
  await expect.poll(async () => (await heard()).length).toBe(1);
  await same.press("Enter");
  await expect(same).toHaveAttribute("aria-pressed", "true");
  await expect(smaller).toHaveAttribute("aria-pressed", "false");
  await expect.poll(async () => (await heard()).length).toBe(2);
});
