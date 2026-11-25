# GitHub Actions Workflow Audit

**Date:** 2026-07-13
**Scope:** All workflows in `.github/workflows/` — `ci.yml`, `deploy-admin-dashboard.yml`, `deploy-coach-dashboard.yml`.
**Review areas:** triggers, dependency installation, pnpm cache, Turbo cache, build, lint, typecheck, workspace compatibility, workflow performance.

## 1. Inventory

| Workflow                     | Trigger                                                           | Jobs                                     |
| ---------------------------- | ----------------------------------------------------------------- | ---------------------------------------- |
| `ci.yml`                     | `push`/`pull_request` on `main`, `develop`                        | `lint`, `type-check`, `build` (parallel) |
| `deploy-admin-dashboard.yml` | `push` to `main`, paths: `apps/admin-dashboard/**`, `packages/**` | `deploy` (build + Vercel deploy)         |
| `deploy-coach-dashboard.yml` | `push` to `main`, paths: `apps/coach-dashboard/**`, `packages/**` | `deploy` (build + Vercel deploy)         |

## 2. Findings & Fixes Applied

| #   | Severity                    | Area                                        | Finding                                                                                                                                                                                                                                                                                                                                                                                                                    | Fix                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| --- | --------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Bug**                     | Deploy build step / workspace compatibility | Both deploy workflows built the app with `pnpm --filter <app> build`, which only runs that single package's own `build` script — it does **not** build internal `@motus/*` package dependencies first. Since every internal package resolves via compiled `dist/` (`"main": "./dist/index.js"`), a clean checkout (no pre-existing `dist/`, as on a fresh runner) would fail to resolve these imports during `next build`. | Changed build step to `pnpm turbo run build --filter=motus-admin-dashboard` / `--filter=motus-coach-dashboard`. Turbo's task graph (`dependsOn: ["^build"]`) automatically builds all required upstream packages first. Verified via `turbo run build --filter=<app> --dry-run=json` that the full dependency closure (`@motus/types`, `@motus/ui`, `@motus/utils`, `@motus/auth`, `@motus/database`, `@motus/api-middleware` as applicable) is included. |
| 2   | **Bug**                     | Secrets / deploy-coach-dashboard            | `vercel-token: ${{ secrets.VERSEL_TOKEN }}` — typo'd secret name (`VERSEL_TOKEN` instead of `VERCEL_TOKEN`). Inconsistent with `deploy-admin-dashboard.yml`, which correctly references `VERCEL_TOKEN`, and with `.env.example`. This would cause Vercel authentication to fail on every coach-dashboard deploy (unless a secret was mistakenly created with the typo'd name).                                             | Corrected to `secrets.VERCEL_TOKEN`.                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 3   | **Compatibility**           | Node version, all 3 workflows               | All jobs pinned `node-version: 18`, but `package.json` `engines.node` requires `>=22` and `.nvmrc` specifies `22`. CI was running on a Node major version the project doesn't declare support for — divergent from local/production runtime.                                                                                                                                                                               | Changed all `actions/setup-node` steps to `node-version-file: '.nvmrc'`, making `.nvmrc` (22) the single source of truth.                                                                                                                                                                                                                                                                                                                                 |
| 4   | **Performance**             | Turbo cache, all 3 workflows                | No workflow cached `.turbo/` between runs. Every push/PR re-executed all tasks from scratch even when unrelated files changed, wasting CI minutes since Turbo's own local caching was never persisted across runner instances.                                                                                                                                                                                             | Added an `actions/cache@v4` step (path `.turbo`, keyed by OS + job + `pnpm-lock.yaml` hash, with restore-keys fallback) to every job in all 3 workflows, placed after install and before the cached command.                                                                                                                                                                                                                                              |
| 5   | **Performance/reliability** | Concurrency, all 3 workflows                | No `concurrency` group. Rapid successive pushes to the same branch/PR would queue redundant, overlapping runs (including overlapping Vercel deploys to the same project).                                                                                                                                                                                                                                                  | Added `concurrency: { group, cancel-in-progress: true }` scoped per workflow+ref to `ci.yml` and per deploy target to both deploy workflows.                                                                                                                                                                                                                                                                                                              |

## 3. Verified Already-Correct Configuration (no change needed)

- **pnpm/action-setup ordering**: `pnpm/action-setup` runs before `actions/setup-node`, which is required for `setup-node`'s `cache: 'pnpm'` to detect the pnpm executable — already correct in all 3 workflows.
- **`--frozen-lockfile`**: All install steps correctly use `pnpm install --frozen-lockfile`, preventing silent lockfile drift in CI.
- **pnpm version pin**: `pnpm/action-setup@v2` with `version: 8.15.0` matches the root `package.json`'s `"packageManager": "pnpm@8.15.0"` in all 3 workflows.
- **Deploy path filters**: Both deploy workflows correctly scope triggers to their own app directory plus `packages/**` (shared dependencies), avoiding unnecessary deploys of the unrelated app.
- **CI job parallelism**: `lint`, `type-check`, and `build` in `ci.yml` already run as independent parallel jobs (no artificial serialization).

## 4. Recommendations (not applied — requires explicit approval)

- **Remote Caching**: Enabling Turborepo Remote Caching (Vercel or self-hosted) would let all 3 workflows and local development share a single cache, rather than each relying on separate GitHub Actions caches. Requires provisioning a token/secret, so left as a follow-up decision.
- **Deploy triggers on root config changes**: Deploy workflows don't trigger on changes to root `pnpm-lock.yaml` or `turbo.json`. This is likely intentional (avoid deploying on infra-only changes) but worth confirming with the team.
- **`amondnet/vercel-action@v25`**: Consider pinning to a commit SHA instead of a tag for supply-chain safety — out of scope for a "safe, behavior-preserving" pass since it's a third-party action version change.

## 5. Verification

All local equivalents of the CI/deploy pipeline steps were run and passed after the fixes:

```
pnpm build      → 9/9 tasks successful
pnpm lint       → 10/10 tasks successful
pnpm typecheck  → 16/16 tasks successful

pnpm turbo run build --filter=motus-admin-dashboard --dry-run=json
  → confirms build graph: @motus/config, @motus/types, @motus/ui, @motus/utils, motus-admin-dashboard

pnpm turbo run build --filter=motus-coach-dashboard --dry-run=json
  → confirms build graph: @motus/api-middleware, @motus/auth, @motus/config, @motus/database,
    @motus/types, @motus/ui, @motus/utils, motus-coach-dashboard
```

All 3 workflow YAML files were parsed successfully with `js-yaml` to confirm syntactic validity after edits.
