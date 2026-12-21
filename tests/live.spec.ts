import { test, expect } from "@playwright/test";
import { staging } from "../pages/SignupPage";
import { account } from "../utils/data";
import { ProfilePage } from "../pages/ProfilePage";
import { emailCode } from "../utils/inbox";
import { statSync } from "node:fs";

test.use({ video: "off", screenshot: "off", trace: "off" });
test("S02 verify email and complete agency registration", async ({ page }) => {
  test.skip(
    process.env.ALLOW_STAGING_SIGNUP !== "yes",
    "BLOCKED: needs approved staging data and Mailosaur inbox",
  );
  test.setTimeout(240000);
  for (const key of [
    "QA_EMAIL",
    "QA_PHONE",
    "QA_REGISTRATION",
    "QA_DOCUMENT",
    "MAILOSAUR_API_KEY",
    "MAILOSAUR_SERVER_ID",
  ])
    if (!process.env[key]) throw Error("Missing " + key);
  const data = account(true);
  if (
    !data.email.endsWith(
      "@" + process.env.MAILOSAUR_SERVER_ID + ".mailosaur.net",
    )
  )
    throw Error("Use the authorized Mailosaur server domain");
  const doc = statSync(process.env.QA_DOCUMENT!);
  if (!doc.isFile() || doc.size === 0 || doc.size > 5242880)
    throw Error("Invalid staging fixture");
  let sent = false;
  await page.context().route("**/*", (route) => {
    const req = route.request();
    if (["GET", "HEAD", "OPTIONS"].includes(req.method()))
      return route.continue();
    if (req.url() === staging && req.method() === "POST" && !sent) {
      sent = true;
      return route.continue();
    }
    if (
      sent &&
      req.url() !== staging &&
      [
        "https://stage.cloudedu.com.au",
        "https://authorized-partner.vercel.app",
      ].includes(new URL(req.url()).origin)
    )
      return route.continue();
    return route.abort();
  });
  const form = new ProfilePage(page);
  await form.enter();
  await form.agree();
  await form.fill(data);
  const start = new Date();
  await form.next();
  await expect(form.text("Email Verification code")).toBeVisible();
  await form.verify(await emailCode(data.email, start));
  await test.step("Agency details and Back retention", () =>
    form.agency(data.email));
  await test.step("Professional experience", () => form.experience());
  await test.step("Preferences, document and confirmation", () =>
    form.finish());
});
