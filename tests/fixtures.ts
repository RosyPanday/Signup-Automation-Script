import { test as base, expect, type Request } from "@playwright/test";
import { SignupPage, staging } from "../pages/SignupPage";

export { expect };

export function isSignupRequest(request: Request) {
  return request.method() === "POST" && request.url() === staging;
}

// Only the separate live spec can send registration data.
export const test = base.extend<{ signup: SignupPage }>({
  signup: async ({ page }, use) => {
    const signup = new SignupPage(page);
    await signup.guard();
    await use(signup);
  },
});
