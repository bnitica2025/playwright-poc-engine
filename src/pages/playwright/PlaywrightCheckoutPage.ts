import { expect, type Page } from "@playwright/test";
import { checkoutLocators } from "../../locators/checkoutLocators.ts";
import { checkoutHtml, type CheckoutPageObject } from "../CheckoutPage.ts";

export class PlaywrightCheckoutPage implements CheckoutPageObject {
  readonly #page: Page;

  constructor(page: Page) {
    this.#page = page;
  }

  async open(): Promise<void> {
    await this.#page.setContent(checkoutHtml);
  }

  async fillEmail(email: string): Promise<void> {
    await this.#page.getByLabel(checkoutLocators.email.label).fill(email);
  }

  async startTrial(): Promise<void> {
    await this.#page.getByRole("button", { name: checkoutLocators.actions.startTrial }).click();
  }

  async expectEmailRequired(): Promise<void> {
    await expect(this.#page.getByRole(checkoutLocators.messages.alertRole)).toHaveText("Email is required");
    await expect(this.#page.getByLabel(checkoutLocators.email.label)).toHaveAttribute("aria-invalid", "true");
  }

  async expectTrialCreated(email: string): Promise<void> {
    await expect(this.#page.getByRole(checkoutLocators.messages.statusRole)).toHaveText(`Trial created for ${email}`);
  }
}

