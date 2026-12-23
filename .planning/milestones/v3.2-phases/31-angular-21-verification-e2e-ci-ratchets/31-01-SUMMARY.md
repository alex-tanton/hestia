---
phase: 31-angular-21-verification-e2e-ci-ratchets
plan: 01
subsystem: verification
tags: [angular-21, vitest, coverage, ci-ratchets, knip, jscpd, audit, repo-hygiene]
requires:
  - phase: 30-theme-toggle-live-nav-badges-query-key-cleanup
    provides: Settings Appearance toggle, live ShellComponent nav badges, inactive query-key sentinels
provides:
  - Verified Angular 21 Vitest v8 coverage above 85/80/80/85 thresholds (VER-01)
  - Verified non-web workspace unit test suites including @hestia/e2e support tests (VER-01)
  - Verified green monorepo CI static, build, security audit, and hygiene ratchets (VER-02)
affects:
  - angular-21-e2e-verification
tech-stack:
  added: []
  patterns:
    - "Zero new packages installed; audit-allowlist.json remains strictly 6 upstream domutils entries"
key-files:
  created:
    - .planning/phases/31-angular-21-verification-e2e-ci-ratchets/31-01-SUMMARY.md
  modified:
    - .planning/phases/31-angular-21-verification-e2e-ci-ratchets/31-RESEARCH.md
key-decisions:
  - "Removed literal legacy product name reference from 31-RESEARCH.md so scripts/check-repo-hygiene.mjs passes cleanly."
requirements-completed:
  - VER-01
  - VER-02
status: complete
completed: 2026-12-23
---

# Phase 31 Plan 01: Angular 21 Unit Coverage & CI Ratchets Summary

**All `@hestia/web` unit/harness tests (58 files, 380 tests) pass above 85/80/80/85 coverage thresholds, all non-web workspace unit tests pass, and every monorepo CI static, build, audit, and hygiene ratchet exits green on Angular 21.**

## Task 1: Unit & Harness Coverage Gate + Non-Web Tests (VER-01)

Command: `pnpm --filter @hestia/web test:coverage && pnpm -r --filter '!@hestia/web' test` — **PASS (exit 0)**

### `@hestia/web` Coverage Summary (`apps/web/coverage/coverage-summary.json`)

- **Test Files:** `58 passed (58)`
- **Tests:** `380 passed (380)` (`55.20s`)
- **Statements:** `93.59%` (`3388 / 3620`, threshold `>= 85%`)
- **Branches:** `80.77%` (`1538 / 1904`, threshold `>= 80%`)
- **Functions:** `91.14%` (`916 / 1005`, threshold `>= 80%`)
- **Lines:** `94.88%` (`3136 / 3305`, threshold `>= 85%`)

### Non-Web Workspace Test Suites

| Package | Test Files | Tests | Status |
|---------|-----------|-------|--------|
| `packages/matching` | 5 passed (5) | 156 passed (156) | PASS |
| `packages/shared` | 16 passed (16) | 214 passed (214) | PASS |
| `packages/recurrence` | 4 passed (4) | 72 passed (72) | PASS |
| `e2e` (support unit tests) | — | 15 passed (15) | PASS |
| `apps/service` | 57 passed (57) | 799 passed (799) | PASS |

## Task 2: Monorepo CI Static, Build & Hygiene Ratchets (VER-02)

| Gate | Command | Result | Details |
|------|---------|--------|---------|
| Typecheck | `pnpm typecheck` | PASS | All 7 workspace projects clean |
| Lint | `pnpm lint` | PASS | `eslint --max-warnings=0 .` |
| Format | `pnpm format:check` | PASS | All matched files use Prettier code style |
| Build & M3 Ratchets | `pnpm build` | PASS | App shell `311.3 KB` gzipped (budget `350 KB`), magic link off, M3 ratchets clean |
| Knip | `pnpm knip` | PASS | Exit 0 |
| Knip Baseline | `node scripts/check-knip-baseline.mjs` | PASS | `knip-baseline: 67 rows match` |
| Duplication | `pnpm jscpd` | PASS | 104 clones, `1.62%` lines / `1.80%` tokens (<= `2%`) |
| Production Audit | `node scripts/audit-prod.mjs` | PASS | `6 advisories, 6 allowed, 0 problems` |
| Audit Allowlist Check | `scripts/audit-allowlist.json` check | PASS | Verified exactly `6` `domutils` entries (0 Angular entries) |
| Repo Hygiene | `node scripts/check-repo-hygiene.mjs` | PASS | `repo-hygiene: clean (785 files, 8 scripts)` (after fixing literal legacy name mention in `31-RESEARCH.md` in `97e2bc5`) |
| Migrations Append-Only | `node scripts/check-migrations-append-only.mjs --base HEAD~1` | PASS | `migrations: 0 added, nothing else changed` |

## Deviations from Plan

- Fixed 1 `repo-hygiene` finding in `.planning/phases/31-angular-21-verification-e2e-ci-ratchets/31-RESEARCH.md` (commit `97e2bc5`) where the research doc quoted the legacy product name literally when describing `check-repo-hygiene.mjs`.

## Threat Register Status

- **T-31-01** (`scripts/audit-allowlist.json`): Mitigated — `audit-prod.mjs` exited 0 with exactly 6 `domutils` entries and 0 Angular entries.
- **T-31-02** (`apps/web/scripts/check-build.mjs`): Mitigated — `pnpm build` exited 0 with `311.3 KB` gzipped shell budget and strict M3/CSP checks.
- **T-31-SC** (Supply chain): Satisfied — zero packages added or modified.

## Self-Check: PASSED

- All unit, coverage, build, audit, and hygiene checks exited 0 on Angular 21.
- No coverage thresholds were weakened and no `audit-allowlist.json` entries were added.
