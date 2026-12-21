import { expect, Page, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

export const staging = "https://stage.cloudedu.com.au/api/tempuser/";

export class SignupPage {
  constructor(readonly page: Page) {}
  field(name: string) {
    return this.page.locator('input[name="' + name + '"]');
  }
  button(name: string) {
    return this.page.getByRole("button", { name, exact: true });
  }
  text(value: string) {
    return this.page.getByText(value, { exact: true });
  }
  get consent() {
    return this.page.getByRole("checkbox", { name: /I agree/ });
  }
  async guard() {
    await this.page
      .context()
      .route("**/*", (route) =>
        ["GET", "HEAD", "OPTIONS"].includes(route.request().method())
          ? route.continue()
          : route.abort(),
      );
  }
  async capture(name: string) {
    await mkdir("screenshots", { recursive: true });
    const path = "screenshots/" + name + ".png";
    await this.page.screenshot({
      path,
      fullPage: true,
      maskColor: "#cbd5e1",
      mask: [this.field("password"), this.field("confirmPassword")],
    });
    await test.info().attach(name, { path, contentType: "image/png" });
  }
  async enter() {
    await this.page.goto("/", { waitUntil: "domcontentloaded" });
    await this.page
      .getByRole("link", { name: "Get Started", exact: true })
      .first()
      .click();
    await this.page.waitForURL("/register", { waitUntil: "domcontentloaded" });
    await expect(this.page).toHaveTitle("Authorized Partner");
    await expect(this.text("Register Your Agency")).toBeVisible({
      timeout: 45000,
    });
    await expect(this.consent).not.toBeChecked();
  }
  async agree() {
    await this.consent.click();
    await expect(this.consent).toBeChecked();
    await expect(
      this.page.getByRole("link", { name: "Continue" }),
    ).toHaveAttribute("href", /step=setup/);
    await this.button("Continue").click();
    await this.page.waitForURL("/register?step=setup", {
      waitUntil: "domcontentloaded",
    });
    await this.ready();
  }
  async ready() {
    await expect(this.text("Provide your personal details.")).toBeVisible();
    for (const name of [
      "firstName",
      "lastName",
      "email",
      "phoneNumber",
      "password",
      "confirmPassword",
    ])
      await expect(this.field(name)).toBeVisible();
    await expect(this.button("Next")).toBeEnabled();
  }
  async fill(values: Record<string, string>) {
    for (const [name, value] of Object.entries(values))
      await this.field(name).fill(value);
  }
  async next() {
    await this.button("Next").click();
  }
}
