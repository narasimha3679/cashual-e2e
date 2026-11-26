# cashual-e2e

Playwright + TypeScript suite for **Cashual** (`https://cashual.org`).

Built from an empty folder, on purpose, so every file can be explained in an interview. This README is
the source of truth for **what exists today** — it is updated in the same commit as each new piece.

---

## Status

| Piece | State |
|---|---|
| Suite | 2 tests green (`setup` + `chromium`) |
| Auth | `storageState` via setup project — no login in any test |
| Page objects | `DashboardPage` |
| Fixtures | `dashboardPage` (typed, `test.extend`) |
| Tags | structured `{ tag: '@smoke' }`, filtered with `--grep` |
| Debug artifacts | trace / screenshot / video on failure |
| CI | drafted in `ci-drafts/`, deliberately **not** in `.github/workflows` (see [Roadmap](#roadmap)) |
| Write tests | none yet — needs a confirmed QA company |

Target is the **live** site. Read [Safety rules](#safety-rules) before writing anything that creates
data.

---

## Quick start

```powershell
npm install
npx playwright install chromium

Copy-Item .env.example .env      # then fill E2E_EMAIL / E2E_PASSWORD
npm run auth                     # logs in once, writes auth/standard.json
npm test
```

`.env` (git-ignored):

```ini
BASE_URL=https://cashual.org
E2E_EMAIL=you@example.com
E2E_PASSWORD=...
```

Both `BASE_URL` and the two credentials are validated at startup and throw a named error when
missing. A misconfigured run fails in one second instead of timing out in a browser.

### Scripts

| Command | What it does |
|---|---|
| `npm test` | Full suite (setup → chromium) |
| `npm run test:smoke` | Chromium only, `@smoke` tagged tests |
| `npm run test:headed` | Same suite with a visible browser |
| `npm run test:ui` | Playwright UI mode |
| `npm run auth` | Setup project only — refreshes `auth/standard.json` |
| `npm run report` | Opens the last HTML report |
| `npm run typecheck` | `tsc --noEmit` |

---

## Layout

```text
playwright.config.ts        run policy: projects, retries, timeouts, reporters, artifacts
tsconfig.json               strict TS, NodeNext resolution
.env / .env.example         target URL + credentials (secrets never committed)
auth/standard.json          saved browser session — generated, git-ignored

src/
  pages/dashboard.page.ts   page object: locators + navigation, no assertions
  fixtures/test.ts          typed `test` entry point; owns page-object wiring

tests/
  setup/auth.setup.ts       logs in once, writes storageState
  ui/dashboard.spec.ts      the assertions
```

---

## How a run works

```text
setup project   →  logs in, saves cookies + localStorage to auth/standard.json
     │
     └─ dependency
chromium project →  new browser context preloaded with that state
                    fixture builds DashboardPage
                    spec navigates and asserts
```

Three consequences worth knowing:

1. **No spec ever logs in.** Login happens once per run, in the setup project. A UI test that starts
   with a login form is a test you will one day wait 30 seconds for.
2. **`dependencies: ['setup']`** makes the setup project a prerequisite: it runs first, and if it
   fails the UI tests are skipped rather than failing 20 times for the same reason.
3. **Dependencies are not filtered by `--grep`.** `npm run test:smoke` still runs `authenticate`.
   That is the graph working, not a bug.

---

## Conventions

| Rule | Reason |
|---|---|
| Page objects expose locators and actions, never assertions | The same page gets asserted differently in different tests; assertions belong to the test |
| Specs import `test`/`expect` from `src/fixtures/test`, never from `@playwright/test` | One import surface, one place to add fixtures and `expect.extend` |
| Locators are `readonly` properties built in the constructor | Lazy queries — they resolve at action time, so building them early is free |
| Role and label locators before CSS | They survive markup refactors and match what a user (and a screen reader) sees |
| `exact: true` when a label could collide | `getByLabel('Password')` also matches the "Show password" button's `aria-label` |
| Tags are structured (`{ tag: '@smoke' }`), not text in the title | Inherited by `describe`, readable via `test.info().tags`, exported by reporters |
| Tests never assert on data they did not create | Someone adding a customer should not turn the suite red |
| `workers: 1` | One shared live account; parallel writes would race each other |

---

## Test inventory

| Test | File | Tag | Proves |
|---|---|---|---|
| `authenticate` | `tests/setup/auth.setup.ts` | — | Credentials work; session state is written |
| `company owner sees the cockpit` | `tests/ui/dashboard.spec.ts` | `@smoke` | Saved session reaches `/dashboard` without a login step |

---

## Adding a test

1. **Page object** — `src/pages/<thing>.page.ts`: `readonly` locators in the constructor, an `open()`
   that navigates, small action methods. No `expect`.
2. **Fixture** — add the class to the `Fixtures` type in `src/fixtures/test.ts` and register it with
   the same `async ({ page }, use)` shape.
3. **Spec** — `tests/ui/<thing>.spec.ts`, importing from `src/fixtures/test`.
4. **Verify** — `npm run typecheck` then `npm test`.

```ts
test('company owner can open the clients page', { tag: '@smoke' }, async ({ clientsPage }) => {
  await clientsPage.open();
  await expect(clientsPage.heading).toBeVisible();
});
```

---

## Debugging

| Symptom | Do this |
|---|---|
| A test failed locally, no trace | `npx playwright test --trace on` — locally `retries: 0`, so `on-first-retry` never fires |
| Need the visual timeline | `npx playwright show-trace <file>.zip`, or `npm run report` |
| Need the DOM without a browser | `test-results/**/error-context.md` — accessibility snapshot of the failure |

Read order inside the trace: **last red action → Before snapshot → resolved selector → network →
console → source**. The resolved selector is the one Playwright actually used, after role normalisation
and case folding — it is where `exact` bugs show up.

`test-results/` is wiped at the start of every run. Anything worth keeping gets copied out;
`traces/` holds samples and is git-ignored.

---

## Safety rules

This suite points at a live product with real data.

- Never run write tests with the real business account or against real business data. Use the
  dedicated QA account and company; if a separate QA build exists, prefer it.
- Write tests use a **dedicated QA account and company** — never the real business account.
- No payroll runs, remittances, T4/ROE generation, or anything that sends email.
- Every created record carries a marker prefix (for example `E2E-`) and is deleted in teardown, so a
  failed run leaves something findable and removable.

---

## Roadmap

| Next | Why it is next |
|---|---|
| `ClientsPage` + read-only spec | Second page object, proves the pattern generalises |
| Write test with teardown | The interview question that separates a demo from a framework |
| `--ui` / `--debug` walkthrough | Debugging row in the skills matrix is still unproven |
| CI | `ci-drafts/cashual-e2e.yml` holds a first draft. It is parked outside `.github/workflows` on purpose, so no push can arm a pipeline before the plan is agreed |

---

## Changelog

Newest first. One line per change, added when the change lands.

- **2026-11-26** — Extracted from the interview-prep monorepo into its own repo. CI draft paths made
  repo-relative (`projects/cashual-e2e/` prefixes removed), local-app scaffolding removed (the suite
  targets deployed builds only), `auth/.gitkeep` added so the generated-session folder survives clone.
- **2026-11-26** — `README.md` written; CI draft moved to `ci-drafts/` so it cannot be armed by
  accident. Suite re-verified: 2 passed (12.1s).
- **2026-11-24** — `DashboardPage`, typed fixture, first green spec, `@smoke` tag, trace captured and
  decoded, CI workflow drafted (not enabled).
- **2026-11-24** — `storageState` auth via setup project; session reuse proven.
- **2026-11-24** — `playwright.config.ts` with live target, `serviceWorkers: 'block'`, artifacts on
  failure, `list` + `html` reporters.
- **2026-11-24** — project scaffold: dependencies installed, `tsconfig.json` (NodeNext), `.env` guard.
