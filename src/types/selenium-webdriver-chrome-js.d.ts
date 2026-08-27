declare module "selenium-webdriver/chrome.js" {
  import type { chromium } from "selenium-webdriver";

  export class Options extends chromium.Options {
    setChromeBinaryPath(path: string): Options;
  }
}

