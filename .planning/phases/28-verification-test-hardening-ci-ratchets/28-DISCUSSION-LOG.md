# Phase 28: Verification, Test Hardening & CI Ratchets - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-08
**Phase:** 28-Verification, Test Hardening & CI Ratchets
**Areas discussed:** Angular Unit & Harness Coverage, Playwright E2E Mobile & Desktop Matrix, WCAG 2.1 AA Accessibility Audits, CI Ratchets & Build Checks

---

## Angular Unit & Harness Coverage

### Question 1: Vitest coverage thresholds in `apps/web/vite.config.ts`
| Option | Description | Selected |
|--------|-------------|----------|
| Raise thresholds to 85% statements/lines, 80% branches/functions | Tightens the CI ratchet after auditing and filling component test gaps | ✓ |
| Keep current thresholds (82/77/75/83) | Focus on adding missing harness tests without raising the bar | |
| Maximum strictness (90%+ across all metrics) | Enforce near-complete branch and statement coverage | |
| You decide | Pick the threshold that fits best after auditing current coverage | |

**User's choice:** Raise thresholds to 85% statements/lines, 80% branches/functions.

### Question 2: Angular Material component test harness usage
| Option | Description | Selected |
|--------|-------------|----------|
| Hybrid: Material Harnesses for all M3 controls + Testing Library for semantic text/headings | Uses MatDialogHarness, MatBottomSheetHarness, MatSnackBarHarness, MatTabGroupHarness, MatSlideToggleHarness, etc., alongside role/text assertions | |
| Strict Material Harnesses everywhere | Refactor existing tests to replace DOM queries with TestbedHarnessEnvironment harnesses wherever possible | ✓ |
| Harnesses only for newly added or gap-filled tests | Leave existing 47 spec files as-is unless failing | |
| You decide | Standardize on the most reliable pattern per component | |

**User's choice:** Strict Material Harnesses everywhere — Refactor existing tests to replace DOM queries with TestbedHarnessEnvironment harnesses wherever possible.

### Question 3: BreakpointObserver and browser API mocking in Vitest
| Option | Description | Selected |
|--------|-------------|----------|
| Explicit shared test helpers/mocks | Standardize a BreakpointObserver mock helper (mobile/desktop toggle) and browser API stubs in test-setup or per-spec helpers so every responsive component tests both `<600px` and `>=600px` paths | ✓ |
| Inline mocks per spec file | Keep test helpers local to each spec file to avoid shared test harness coupling | |
| Test desktop default in unit tests, cover mobile in Playwright | Keep unit tests focused on logic and let E2E cover responsive switching | |
| You decide | Choose the cleanest approach for Vitest + jsdom | |

**User's choice:** Explicit shared test helpers/mocks.

### Question 4: Console error / Angular runtime warning guard
| Option | Description | Selected |
|--------|-------------|----------|
| Fail on unexpected Angular runtime errors/console.error | Add a global test-setup guard that fails on unexpected console.error or Angular NG0* warnings unless explicitly spied/expected | ✓ |
| Keep standard Vitest behavior | Only fail on explicit test assertion failures | |
| You decide | Enable if it doesn't cause excessive churn in existing 47 specs | |

**User's choice:** Fail on unexpected Angular runtime errors/console.error.

---

## Playwright E2E Mobile & Desktop Matrix

### Question 1: Viewport matrix structure in `e2e/playwright.config.ts`
| Option | Description | Selected |
|--------|-------------|----------|
| Dedicated mobile project for responsive journeys + full desktop suite | Add a Mobile Chrome (`<600px`) Playwright project running responsive/shell/modal/planner/scanner/a11y specs while all 24 sequential journeys run on Desktop Chrome | |
| Full 2x matrix (all 24 journeys on both Desktop & Mobile) | Run every spec on both projects | |
| Single Desktop project with inline `page.setViewportSize()` | Test mobile (`<600px`) inside the existing sequential specs without a second Playwright project | |
| You decide | Pick the matrix that best satisfies VERIFY-02 within the 40-minute CI budget | ✓ |

**User's choice:** You decide — Pick the matrix that best satisfies VERIFY-02 within the 40-minute CI budget.

### Question 2: Handling of the 24 existing E2E specs (`01-*` through `24-*`)
| Option | Description | Selected |
|--------|-------------|----------|
| Update all 24 existing specs in-place to Angular M3 selectors/routes | Keeps the sequential 01-24 journey continuity and shared DB seed intact | |
| Archive legacy 01-24 specs and write a fresh Angular M3 E2E suite | Clean slate, but loses edge-case coverage from journeys 08, 11, 12, 16, 18, 20 | ✓ |
| You decide | Preserve all critical journeys while adapting selectors/routes cleanly | |

**User's choice:** Archive legacy 01-24 specs and write a fresh Angular M3 E2E suite.

### Question 3: Scope of the fresh Angular M3 E2E suite
| Option | Description | Selected |
|--------|-------------|----------|
| Full v3.1 user journeys + critical edge cases | Cover Auth/Magic Link/Onboarding, Household Switcher & Invites, Dashboard & FAB, Lists + Barcode Scanner + Offline Sync, Deals & Flyers, Meals/Bills/Chores/Settings, plus Caddy/CSP/Ingress & Rate-limit checks | ✓ |
| Core v3.1 UI journeys only | Focus on happy-path & primary error/empty states across the 6 UI feature areas plus a11y | |
| You decide | Balance comprehensive coverage with fast sequential execution | |

**User's choice:** Full v3.1 user journeys + critical edge cases.

### Question 4: Archiving mechanism for legacy 01-24 specs
| Option | Description | Selected |
|--------|-------------|----------|
| Delete legacy specs from `e2e/tests/` (preserved in git history) | Keeps Knip, ESLint, jscpd, and Playwright discovery clean with zero dead-code noise | ✓ |
| Move legacy specs to `e2e/tests/_archive/` (excluded from Playwright/ESLint/Knip) | Keeps files visible on disk for reference | |
| You decide | Whichever keeps CI hygiene gates cleanest | |

**User's choice:** Delete legacy specs from `e2e/tests/` (preserved in git history).

---

## WCAG 2.1 AA Accessibility Audits

### Question 1: Automated axe-core audit matrix
| Option | Description | Selected |
|--------|-------------|----------|
| Full 4-way matrix (Light/Dark x Mobile/Desktop) on all routes & key states | Ensures bottom Navigation Bar (`<600px`), Navigation Rail (`>=600px`), MatBottomSheet, MatDialog, and Warm Terracotta contrast pass WCAG 2.1 AA everywhere | ✓ |
| Light/Dark on Desktop + Mobile spot-check on shell/dialogs | Faster execution while still checking responsive layout a11y | |
| You decide | Cover all screens in both themes and both breakpoints cleanly | |

**User's choice:** Full 4-way matrix (Light/Dark x Mobile/Desktop) on all routes & key states.

### Question 2: Violation enforcement strictness
| Option | Description | Selected |
|--------|-------------|----------|
| Zero violations allowed | Fix every WCAG 2.1 AA violation in app code/templates/theme tokens with zero axe-core rule exclusions | ✓ |
| Allow documented per-rule exclusions only for verified Angular Material/CDK upstream bugs | Require a comment + issue reference if any rule is scoped | |
| You decide | Aim for zero violations and only flag upstream Material bugs if encountered | |

**User's choice:** Zero violations allowed.

### Question 3: Keyboard navigation, focus management, and heading hierarchy
| Option | Description | Selected |
|--------|-------------|----------|
| Include keyboard, focus, and heading-hierarchy assertions | Assert single-`<h1>` per view, Escape/Tab focus trapping in MatDialog/MatBottomSheet, and keyboard accessibility on interactive controls | ✓ |
| Automated axe-core rules only | Rely on axe-core WCAG 2.1 AA tags without custom keyboard/focus assertions | |
| You decide | Add targeted keyboard/focus checks where Material/CDK components interact | |

**User's choice:** Include keyboard, focus, and heading-hierarchy assertions.

### Question 4: Light/Dark theme exercise mechanism
| Option | Description | Selected |
|--------|-------------|----------|
| Both: Playwright `colorScheme` ('light'/'dark') + verify `ThemeService` toggle | Tests OS preference media query AND in-app theme switching | ✓ |
| Playwright `colorScheme: 'dark'` only | Mirrors existing `17-accessibility-states.spec.ts` pattern | |
| You decide | Match how ThemeService resolves dark mode in `apps/web` | |

**User's choice:** Both: Playwright `colorScheme` ('light'/'dark') + verify `ThemeService` toggle.

---

## CI Ratchets & Build Checks

### Question 1: `apps/web/scripts/check-build.mjs` and M3 architectural guards
| Option | Description | Selected |
|--------|-------------|----------|
| Update `check-build.mjs` to Angular paths + add strict M3 architectural ratchets | Point magic-link checks to Angular auth components, verify `dist/browser` output, and fail on `::ng-deep`, bespoke CSS files, or external Google Fonts CDN URLs | |
| Update `check-build.mjs` paths only | Fix the legacy `.tsx` paths and Angular dist layout without adding new M3 lint/build checks | |
| You decide | Update `check-build.mjs` and add whatever build/lint guards are cleanest | ✓ |

**User's choice:** You decide — Update `check-build.mjs` and add whatever build/lint guards are cleanest.

### Question 2: Knip, jscpd, and ESLint ratchets
| Option | Description | Selected |
|--------|-------------|----------|
| Reconcile Knip baseline to zero stale entries + keep current ESLint/jscpd thresholds | Prune any dead exports/dependencies introduced during Phases 22-27 and ensure `pnpm knip`, `pnpm jscpd` (`<=2%`), and `pnpm lint` (`--max-warnings=0`) pass cleanly | ✓ |
| Add `@angular-eslint` template/component rules as well | Enforce OnPush, standalone, and template a11y lint rules in ESLint | |
| You decide | Reconcile Knip baseline and add Angular lint rules only if zero-churn | |

**User's choice:** Reconcile Knip baseline to zero stale entries + keep current ESLint/jscpd thresholds.

### Question 3: Production bundle size ratchet
| Option | Description | Selected |
|--------|-------------|----------|
| Measure actual Angular 19 shell size and set budget to actual + ~10% headroom (capped at 350KB) | Locks in current bundle efficiency as a regression ratchet | |
| Keep 350KB gzipped budget as-is | Avoids flaky failures from minor dependency updates | |
| You decide | Set the tightest safe budget after measuring the production build | ✓ |

**User's choice:** You decide — Set the tightest safe budget after measuring the production build.

### Question 4: Final Phase 28 verification bar
| Option | Description | Selected |
|--------|-------------|----------|
| Yes — require all CI gates (lint, format, typecheck, unit+coverage, build, hygiene, and E2E) to pass locally before completing Phase 28 | Full local parity with CI before marking Phase 28 done | ✓ |
| Run all non-Docker CI gates locally and defer full Docker E2E to CI if local Docker isn't running | Faster local turnaround if Docker stack isn't up | |
| You decide | Run everything available locally | |

**User's choice:** Yes — require all CI gates (lint, format, typecheck, unit+coverage, build, hygiene, and E2E) to pass locally before completing Phase 28.

---

## the agent's Discretion
- Playwright mobile/desktop viewport matrix structure (`e2e/playwright.config.ts` project vs inline viewport switching) to satisfy `VERIFY-02` cleanly within the 40-minute CI budget.
- Exact implementation of `apps/web/scripts/check-build.mjs` updates, M3 architectural ratchets, and production shell bundle budget after measuring the Angular 19 build.

## Deferred Ideas
None — discussion stayed within phase scope.
