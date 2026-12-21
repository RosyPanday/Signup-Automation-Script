import { test, expect } from "@playwright/test";
import { SignupPage, staging } from "../pages/SignupPage";
import { account } from "../utils/data";

test("S01 homepage through setup to intercepted staging request", async ({
  page,
}) => {
  const signup = new SignupPage(page);
  await signup.guard();
  await signup.enter();
  await signup.capture("consent");
  await signup.agree();
  const data = account();
  await signup.fill(data);
  await expect(signup.field("phoneNumber")).not.toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await signup.capture("setup");
  const request = page.waitForRequest(
    (r) => r.url() === staging && r.method() === "POST",
    { timeout: 15000 },
  );
  const [sent] = await Promise.all([request, signup.next()]);
  expect(sent.postDataJSON().email_address).toBe(data.email);
  expect(sent.postDataJSON().phone_number).toBe("+977" + data.phoneNumber);
  await expect(signup.text("Network Error")).toBeVisible();
  await expect(signup.field("email")).toHaveValue(data.email);
});
