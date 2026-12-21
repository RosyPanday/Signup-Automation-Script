import { test, expect, isSignupRequest } from "./fixtures";
import type { SignupPage } from "../pages/SignupPage";
import { account } from "../utils/data";

test("V01 Continue stays on the terms page without consent", async ({
  page,
  signup,
}) => {
  await page.goto("/register", { waitUntil: "domcontentloaded" });
  await expect(signup.consent).not.toBeChecked();
  await signup.button("Continue").click();
  await expect(page.getByRole("link", { name: "Continue" })).toHaveAttribute(
    "href",
    "",
  );
  await expect(page).toHaveURL("/register");
  await expect(signup.field("firstName")).toHaveCount(0);
});

test.describe("Account validation", () => {
  test.beforeEach(async ({ page, signup }) => {
    await page.goto("/register?step=setup", { waitUntil: "domcontentloaded" });
    await signup.ready();
  });

  test("V02 empty fields show the required messages", async ({ signup }) => {
    await signup.next();
    for (const message of [
      "First name must be at least 2 characters",
      "Last name must be at least 2 characters",
      "Invalid email address",
    ]) {
      await expect(signup.text(message)).toBeVisible();
    }
    await expect(
      signup.text("Password must be at least 8 characters"),
    ).toHaveCount(2);
    await signup.capture("empty");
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
      "V06 password confirmation differs",
      { confirmPassword: "Different!24" },
      "Passwords do not match",
    ],
  ] as const) {
    test(title, async ({ page, signup }) => {
      await signup.fill({ ...account(), ...changes });
      await signup.next();
      await expect(signup.text(error).first()).toBeVisible();
      await expect(page).toHaveURL("/register?step=setup");
    });
  }

  async function submitShortPhone(signup: SignupPage) {
    const { phoneNumber, ...details } = account();
    await signup.fill(details);
    const phone = signup.field("phoneNumber");
    await phone.pressSequentially("12");
    await expect(phone).toHaveValue("12");
    await phone.press("Tab");
    await signup.next();
    await expect(phone).toHaveAttribute("aria-invalid", "true");
    await expect(signup.text("Please enter valid phone numbers")).toBeVisible();
  }

  test("V07 two-digit phone shows a warning", async ({ page, signup }) => {
    await submitShortPhone(signup);
    await expect(page).toHaveURL("/register?step=setup");
  });

  test("V08 leaving the phone blank sends only the country code", async ({
    page,
    signup,
  }) => {
    await signup.fill({ ...account(), phoneNumber: "" });
    const [request] = await Promise.all([
      page.waitForRequest(isSignupRequest),
      signup.next(),
    ]);
    expect(request.postDataJSON().phone_number).toBe("+977");
    await expect(signup.field("phoneNumber")).not.toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  test("V09 a rejected phone number should stop submission", async ({
    page,
    signup,
  }) => {
    const attempts: string[] = [];
    page.on("request", (r) => {
      if (isSignupRequest(r)) attempts.push(r.postDataJSON().phone_number);
    });
    await submitShortPhone(signup);
    await signup.capture("invalid-phone");

    // Only the documented single request qualifies as QA-01.
    if (attempts.length) expect(attempts).toEqual(["+97712"]);
    test.fail(true, "QA-01: the client submits +97712 despite the warning");
    expect(
      attempts,
      "Invalid phone reached the intercepted registration endpoint",
    ).toEqual([]);
  });
});
