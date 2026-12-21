import { randomUUID } from "node:crypto";

export function account(live = false) {
  const id = randomUUID().replaceAll("-", "").slice(0, 12);
  const password = (live && process.env.QA_PASSWORD) || "Qa9!" + id;
  return {
    firstName: process.env.QA_FIRST || "Test",
    lastName: process.env.QA_LAST || "Example",
    email: live ? process.env.QA_EMAIL! : "qa-" + id + "@example.com",
    phoneNumber: (live && process.env.QA_PHONE) || "9800000000",
    password,
    confirmPassword: password,
  };
}
