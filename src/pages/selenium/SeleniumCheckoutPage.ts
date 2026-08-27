import assert from "node:assert/strict";
import { By, until, type WebDriver } from "selenium-webdriver";
import { checkoutLocators } from "../../locators/checkoutLocators.ts";
import { checkoutHtml, type CheckoutPageObject } from "../CheckoutPage.ts";

export class SeleniumCheckoutPage implements CheckoutPageObject {
  readonly #driver: WebDriver;

  constructor(driver: WebDriver) {
    this.#driver = driver;
  }

  async open(): Promise<void> {
    await this.#driver.get(`data:text/html;charset=utf-8,${encodeURIComponent(checkoutHtml)}`);
  }

  async fillEmail(email: string): Promise<void> {
    await this.#driver.findElement(By.id(checkoutLocators.email.id)).sendKeys(email);
  }

  async startTrial(): Promise<void> {
    await this.#driver.findElement(By.css("button")).click();
  }

  async expectEmailRequired(): Promise<void> {
    const alert = await this.#driver.wait(
      until.elementLocated(By.css(checkoutLocators.messages.alertSelector)),
      5_000,
    );
    await this.#driver.wait(async () => (await alert.getText()) === "Email is required", 5_000);

    const email = await this.#driver.findElement(By.id(checkoutLocators.email.id));
    assert.equal(await email.getAttribute("aria-invalid"), "true");
  }

  async expectTrialCreated(email: string): Promise<void> {
    const status = await this.#driver.wait(
      until.elementLocated(By.css(checkoutLocators.messages.statusSelector)),
      5_000,
    );
    await this.#driver.wait(async () => (await status.getText()) === `Trial created for ${email}`, 5_000);
  }
}

