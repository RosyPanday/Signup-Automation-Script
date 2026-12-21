import { expect } from "@playwright/test";
import { SignupPage } from "./SignupPage";

export class ProfilePage extends SignupPage {
  async verify(code: string) {
    await this.page.locator('input[maxlength="6"]').fill(code);
    await this.button("Verify Code").click();
    await expect(this.text("About your Agency")).toBeVisible();
  }
  async chooseCountry(prompt: string, country: string) {
    await this.page.getByRole("combobox", { name: prompt }).click();
    await this.page.getByPlaceholder("Search...").fill(country);
    await this.text(country).click();
    await this.page.keyboard.press("Escape");
    await expect(
      this.page.getByRole("combobox", { name: country }),
    ).toBeVisible();
  }
  async chooseCheckbox() {
    const item = this.page.getByRole("checkbox").first();
    await item.click();
    await expect(item).toBeChecked();
  }
  async agency(email: string) {
    const agency = process.env.QA_AGENCY || "Example QA Agency";
    await this.fill({
      agency_name: agency,
      role_in_agency: "Test Manager",
      agency_email: email,
      agency_website: "example.com",
      agency_address: "42 Example Street",
    });
    await this.chooseCountry(
      "Select Your Region of Operation",
      process.env.QA_REGION || "Nepal",
    );
    await this.next();
    await expect(this.text("Experience and Performance Metrics")).toBeVisible();
    await this.button("Back").click();
    await expect(this.field("agency_name")).toHaveValue(agency);
    await this.next();
    await expect(this.text("Experience and Performance Metrics")).toBeVisible();
  }
  async experience() {
    await this.text("Select Your Experience Level").click();
    await this.page
      .getByRole("option", { name: "2 years", exact: true })
      .click();
    await this.fill({
      number_of_students_recruited_annually: "20",
      focus_area: "Undergraduate admissions",
      success_metrics: "90",
    });
    await this.chooseCheckbox();
    await this.next();
    await expect(
      this.text("Provide Business Details and Set Preferences"),
    ).toBeVisible();
  }
  async finish() {
    await this.fill({
      business_registration_number: process.env.QA_REGISTRATION!,
    });
    await this.chooseCountry(
      "Select Your Preferred Countries",
      process.env.QA_COUNTRY || "Canada",
    );
    await this.chooseCheckbox();
    await this.page
      .locator("input[type=file]")
      .first()
      .setInputFiles(process.env.QA_DOCUMENT!);
    await this.button("Submit").click();
    await expect(
      this.page.getByText(/Registration completed!/).first(),
    ).toBeVisible({ timeout: 30000 });
  }
}
