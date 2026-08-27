import type { CheckoutPageObject } from "../pages/CheckoutPage.ts";

export interface CheckoutScenario {
  id: string;
  name: string;
  tags: string[];
  run(checkout: CheckoutPageObject): Promise<void>;
}

export const checkoutScenarios: CheckoutScenario[] = [
  {
    id: "checkout-email-required",
    name: "shows a validation message when email is missing",
    tags: ["@smoke"],
    async run(checkout) {
      await checkout.open();
      await checkout.startTrial();

      await checkout.expectEmailRequired();
    }
  },
  {
    id: "checkout-valid-email",
    name: "accepts a valid work email",
    tags: ["@regression"],
    async run(checkout) {
      const email = "qa@example.com";

      await checkout.open();
      await checkout.fillEmail(email);
      await checkout.startTrial();

      await checkout.expectTrialCreated(email);
    }
  }
];
