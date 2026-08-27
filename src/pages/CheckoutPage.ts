import { checkoutLocators } from "../locators/checkoutLocators.ts";

export interface CheckoutPageObject {
  open(): Promise<void>;
  fillEmail(email: string): Promise<void>;
  startTrial(): Promise<void>;
  expectEmailRequired(): Promise<void>;
  expectTrialCreated(email: string): Promise<void>;
}

export const checkoutHtml = `
  <!doctype html>
  <html lang="en">
    <head>
      <meta charset="utf-8" />
      <title>Demo checkout</title>
    </head>
    <body>
      <main>
        <h1>Automation Demo</h1>
        <label>
          ${checkoutLocators.email.label}
          <input id="${checkoutLocators.email.id}" type="email" autocomplete="email" />
        </label>
        <button type="button">${checkoutLocators.actions.startTrial}</button>
        <p role="${checkoutLocators.messages.alertRole}"></p>
        <p role="${checkoutLocators.messages.statusRole}"></p>
      </main>
      <script>
        const email = document.querySelector("#email");
        const alert = document.querySelector("[role='alert']");
        const status = document.querySelector("[role='status']");
        document.querySelector("button").addEventListener("click", () => {
          alert.textContent = "";
          status.textContent = "";
          email.setAttribute("aria-invalid", "false");

          if (!email.value.trim()) {
            email.setAttribute("aria-invalid", "true");
            alert.textContent = "Email is required";
            return;
          }

          status.textContent = "Trial created for " + email.value;
        });
      </script>
    </body>
  </html>
`;
