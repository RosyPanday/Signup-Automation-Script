# Signup Process Automation Using Playwright and TypeScript

Vrit Technologies QA Intern Task Round · Authorized Partner

The tests open [Authorized Partner](https://authorized-partner.vercel.app/) in Chromium. By default, Playwright intercepts registration requests before they leave the browser. This lets you check the form and inspect the submitted data without creating accounts.

**Current result** — 12 passed, 1 expected failure and 1 blocked. [V09](TEST_REPORT.md#finding-qa-01--malformed-phone-reaches-the-submit-handler) reproduces a phone validation bug. The full signup test needs a staging inbox and an approved upload.

## Workflow and coverage

Home → Get Started → Register Your Agency → Set up your Account → email code → Agency Details → Professional Experience → Verification and Preferences → completion notice.

The Chromium run covered consent and account setup. The site lists four profile steps. The email challenge and the three steps that follow it are documented from the site’s registration JavaScript. They still need a live run.

| Screen | Fields and controls | Progression |
|---|---|---|
| Consent | Required agreement checkbox, Terms of Service and Privacy Policy links, Go to Login and Need Help? Contact Support | Continue receives a setup link after agreement |
| Account | First and last names (2+ characters each), email, country prefix selector (defaults to +977), phone, password and matching confirmation, two password visibility toggles | Next attempts temporary registration. Password requires 8+ characters, uppercase, digit and special character. Blank phone passes the client. |
| Email | Six-digit code, Verify Code and Resend Code | Successful verification creates an account and opens agency details |
| Agency | Required name, role, agency email, website domain without protocol, address and at least one region from a searchable list | Back or Next |
| Experience | Years dropdown (1 through 10+), annual recruitment count (nonnegative integer), focus, success percentage (integer 0–100), one or more services via checkboxes. All required. | Back or Next |
| Preferences | Business registration number, at least one preferred country and institution type, at least one business document (5 MiB maximum per file). Certification details and extra files optional. | Back or Submit. The test requires the application message containing “Registration completed!” |

The inspected screens showed no CAPTCHA, phone verification, radio buttons or date pickers. The live test waits for the final registration message because the site creates the account before collecting agency details.

## Setup

Tested with Linux Mint 22, Node.js 24.11.0, npm 11.6.1 and Git 2.43.0. Use Node 24 and Git with network access to the site and npm. The lockfile supplies TypeScript 7.1.2, Playwright Test 1.66.1, dotenv and the Mailosaur SDK. Run these commands from the repository root.

```sh
npm install
npx playwright install chromium
npx tsc --noEmit
```

CI uses `npm ci` and `npx playwright install --with-deps chromium` on Ubuntu. On Mint the installer selected its Ubuntu 24.04 fallback.

## Run

```sh
npx playwright test
npx playwright test tests/signup.spec.ts
npx playwright test tests/validation.spec.ts
npx playwright test --headed
npx playwright test --debug
npx playwright show-report
```

Headed and debug modes require a desktop. The runner uses one worker with no retries to keep failures visible and avoid repeating writes. V09 uses Playwright’s expected-failure marker for QA-01. A missing warning, a different request payload or an unexpected pass still fails CI. The GitHub Actions workflow publishes artifacts even on failure. A new run replaces the local HTML report and test-results directory.

## Configuration and side effects

No environment file is needed for the default run. Synthetic data uses unique example.com addresses and generated passwords. To override names, copy the template and use fictional values only.

```sh
cp .env.example .env
```

```dotenv
QA_FIRST=Test
QA_LAST=Example
ALLOW_STAGING_SIGNUP=no
```

**S02 is write-enabled.** Only run with permission to accept the terms, create a staging account and upload a synthetic test document. Keep the switch disabled in .env and enable it for one command. The target page calls stage.cloudedu.com.au. No inbox or approved document was supplied. No live account was created during this assessment.

1. Set MAILOSAUR_SERVER_ID and MAILOSAUR_API_KEY for a dedicated authorized test inbox. Set QA_EMAIL to a fresh recipient on that server (for example, qa-unique@SERVER_ID.mailosaur.net with your server ID). Use a unique address per authorized run. The SDK looks for one six-digit code sent after Next for up to 90 seconds.
2. Set QA_PHONE to an assigned test number without the Nepal prefix, QA_REGISTRATION to an approved test identifier and QA_DOCUMENT to the path of a synthetic PDF up to 5 MiB. Store it outside Git or under fixtures-private/. QA_PASSWORD is optional. Use a dedicated test password if subsequent access is needed.
3. Optionally set QA_AGENCY, QA_REGION and QA_COUNTRY to available test values. The flow chooses two years, the first available service and institution type and verifies the saved agency name after Back.
4. Run once with the approved configuration.

```sh
ALLOW_STAGING_SIGNUP=yes npx playwright test tests/live.spec.ts
```

The test limits the temporary signup POST to one per session. It may leave a temporary user, email, verified account, saved profile or upload even if later checks fail. Coordinate cleanup with the staging owner before repeating. The OTP and downstream locators remain unverified. Live media capture is off. Treat all logs and reports as private because Playwright errors can contain field values.

## Where to look

| Path | Purpose |
|---|---|
| `tests/signup.spec.ts` | Homepage, consent, setup payload and recovery after an interrupted request |
| `tests/validation.spec.ts` | Consent, required fields, email, password rules and phone validation |
| `tests/fixtures.ts` | Shared browser setup that blocks writes |
| `tests/live.spec.ts` | Opt-in registration through email verification and final submission |
| `pages/` | Locators, form actions and navigation |
| `utils/` | Test data, Mailosaur code retrieval and evidence collection |
| `playwright.config.ts`, `tsconfig.json` | Browser, timeouts, reporters and TypeScript checks |
| `.github/workflows/playwright.yml` | GitHub Actions run with live signup disabled |

See [the test report](TEST_REPORT.md) for individual results and screenshots. The latest run writes to `execution.log` and `playwright-report/`. Look in `test-results/` for failure details and `videos/` for recordings named by test ID.
# Signup-Automation-Script
