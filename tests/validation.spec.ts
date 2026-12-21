import { test, expect } from "@playwright/test";
import { SignupPage, staging } from "../pages/SignupPage";
import { account } from "../utils/data";

test("V01 unchecked agreement cannot continue", async ({ page }) => {
  const form = new SignupPage(page);
  await form.guard();
  await page.goto("/register", { waitUntil: "domcontentloaded" });
  await expect(form.consent).not.toBeChecked();
  await form.button("Continue").click();
  await expect(page.getByRole("link", { name: "Continue" })).toHaveAttribute(
    "href",
    "",
  );
  await expect(page).toHaveURL("/register");
  await expect(form.field("firstName")).toHaveCount(0);
});

test.describe("Account validation", () => {
  let form: SignupPage;
  test.beforeEach(async ({ page }) => {
    form = new SignupPage(page);
    await form.guard();
    await page.goto("/register?step=setup", { waitUntil: "domcontentloaded" });
    await form.ready();
  });
  test("V02 empty form", async () => {
    await form.next();
    for (const message of [
      "First name must be at least 2 characters",
      "Last name must be at least 2 characters",
      "Invalid email address",
    ])
      await expect(form.text(message)).toBeVisible();
    await expect(
      form.text("Password must be at least 8 characters"),
    ).toHaveCount(2);
    await form.capture("empty");
  });
  for (const [title, changes, error] of [
    [
      "V03 missing first name",
      { firstName: "" },
      "First name must be at least 2 characters",
    ],
    ["V04 malformed email", { email: "qa@invalid" }, "Invalid email address"],
    [
      "V10 password without digit",
      { password: "Qa!Example", confirmPassword: "Qa!Example" },
      "Password must contain at least one number",
    ],
    [
      "V11 password without special character",
      { password: "QaExample1", confirmPassword: "QaExample1" },
      "Password must contain at least one special character",
    ],
    [
      "V12 password without uppercase",
      { password: "qa!example1", confirmPassword: "qa!example1" },
      "Password must contain at least one uppercase letter",
    ],
    [
      "V05 short passwords",
      { password: "Qa!1", confirmPassword: "Qa!1" },
      "Password must be at least 8 characters",
    ],
    [
      "V06 mismatch",
      { confirmPassword: "Different!24" },
      "Passwords do not match",
    ],
    [
      "V07 short phone",
      { phoneNumber: "12" },
      "Please enter valid phone numbers",
    ],
  ] as const) {
    test(title, async ({ page }) => {
      await form.fill({ ...account(), ...changes });
      await form.next();
      await expect(form.text(error).first()).toBeVisible();
      await expect(page).toHaveURL("/register?step=setup");
    });
  }
  test("V08 blank phone is accepted by the client", async ({ page }) => {
    await form.fill({ ...account(), phoneNumber: "" });
    const [request] = await Promise.all([
      page.waitForRequest((r) => r.url() === staging && r.method() === "POST"),
      form.next(),
    ]);
    expect(request.postDataJSON().phone_number).toBe("+977");
    await expect(form.field("phoneNumber")).not.toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  test("V09 invalid phone must prevent a setup request", async ({ page }) => {
    await form.fill({ ...account(), phoneNumber: "12" });
    const attempts: string[] = [];
    page.on("request", (r) => {
      if (r.url() === staging && r.method() === "POST")
        attempts.push(r.postDataJSON().phone_number);
    });
    await form.next();
    await expect(form.text("Please enter valid phone numbers")).toBeVisible();
    await form.capture("invalid-phone");
    expect(
      attempts,
      "Invalid phone reached the intercepted registration endpoint",
    ).toEqual([]);
  });
});
