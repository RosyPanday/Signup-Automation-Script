# Authorized Partner signup test report

**21 December 2026 · 14 cases · 12 PASS · 1 EXPECTED FAILURE · 1 BLOCKED**

Playwright ran 13 tests and skipped S02 because the staging credentials and test document were unavailable. All registration requests were intercepted locally.

## Environment

| Component | Value |
|---|---|
| Site | https://authorized-partner.vercel.app/ |
| Observed setup destination | https://stage.cloudedu.com.au/api/tempuser/ |
| Host | Linux Mint 22 Wilma, x86-64 |
| Runtime | Node.js 24.11.0, npm 11.6.1 |
| Compiler | TypeScript 7.1.2, strict mode |
| Runner | Playwright Test 1.66.1, Chromium headless 161.0.8219.4 |
| Run | npx playwright test, one worker, zero retries |

## Scenarios

V02–V12 open the public account setup screen in an isolated browser context. Each presses Next with the stated changes. Other fields use valid synthetic data unless indicated. All automated default cases block outgoing writes.

| ID | Scenario and steps | Expected result | Actual result | Status |
|---|---|---|---|---|
| S01 | Open home, click Get Started, accept terms, Continue, fill setup and click Next | Correct title, route, six fields and email/phone payload. Preserve email after local abort | Matched setup route and payload. Network Error appeared and email remained | PASS |
| S02 | Submit approved setup, retrieve OTP, Verify Code, save agency, check Back retention, enter experience, upload and Submit | Agency name persists and registration completion notice appears | No approved Mailosaur inbox, test number or document. Live writes disabled | BLOCKED |
| V01 | Click Continue with consent unchecked | No setup destination or form | Empty href, stayed at /register | PASS |
| V02 | Submit all fields empty | Two name errors, email error and two password length errors | All five appeared | PASS |
| V03 | Clear only first name | First name must be at least 2 characters | Matching message on setup | PASS |
| V04 | Enter qa@invalid | Invalid email address | Matching message on setup | PASS |
| V05 | Enter matching four-character passwords | Password must be at least 8 characters | Matching message on setup | PASS |
| V06 | Change confirmation only | Passwords do not match | Matching message on setup | PASS |
| V07 | Enter phone 12 | Please enter valid phone numbers | Matching warning on setup | PASS |
| V08 | Leave phone blank with Nepal selected | Characterize observed client behavior, no invalid state and prefix-only payload | Intercepted +977 with no invalid state | PASS |
| V09 | Enter phone 12 and monitor setup requests | Client rejects invalid phone before POST | Warning appeared alongside a POST attempt containing +97712 | FAIL (expected) |
| V10 | Omit digit from both passwords | Password must contain at least one number | Matching message on setup | PASS |
| V11 | Omit special character from both passwords | Password must contain at least one special character | Matching message on setup | PASS |
| V12 | Omit uppercase from both passwords | Password must contain at least one uppercase letter | Matching message on setup | PASS |

## Finding QA-01 — malformed phone reaches the submit handler

**Suggested severity: medium.** The displayed warning and client submission behavior disagree. With +977 selected, enter 12 and complete every other field correctly. Click Next. V07 confirms the warning. V09 independently detects a POST carrying +97712. This reproduced across runs. Server acceptance and persistence are unknown. The Network Error toast is caused by deliberate local interception.

The public setup schema accepts a phone string and the request builder concatenates prefix and local number. Validate nonempty phone values in the submit schema and align server rules with it. Clarify whether phone is mandatory. If optional, consider omitting the prefix when the local number is blank. V08 documents existing behavior without asserting a business requirement.

## Execution notes and evidence

Two early assertions needed correction. The request uses `email_address`, and leaving the phone blank sends `+977` without a warning. Both checks passed on rerun. Two earlier runs hit 15-second timeouts while loading consent and opening setup. Both transitions now use the browser navigation timeout of 45 seconds. The first GitHub run also missed the V07 warning. Both phone tests now type the digits, verify the field value, move focus and click Next before checking the invalid state and warning.

V09 still reproduces QA-01. Only the final assertion that no request should be sent is marked as an expected failure. Earlier checks reject other payloads and duplicate attempts. If the application starts blocking the request, Playwright reports an unexpected pass. Remove the marker once the fix is confirmed.

- [Consent](screenshots/consent.png), [filled setup](screenshots/setup.png), [empty form](screenshots/empty.png) and [invalid phone](screenshots/invalid-phone.png)
- Local execution.log, final.log, videos/S01.webm and videos/V09.webm
- Local playwright-report/index.html and test-results/ contain the failure screenshot, request assertion and video.
- [Workflow, evidence boundaries and live prerequisites](README.md)
