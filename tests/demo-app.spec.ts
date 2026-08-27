import { test } from "@playwright/test";
import { PlaywrightCheckoutPage } from "../src/pages/playwright/PlaywrightCheckoutPage.ts";
import { checkoutScenarios } from "../src/specs/checkoutContract.ts";

test.describe("Demo app checkout", () => {
  for (const scenario of checkoutScenarios) {
    test(`${scenario.name} ${scenario.tags.join(" ")}`, async ({ page }) => {
      await scenario.run(new PlaywrightCheckoutPage(page));
    });
  }
});
