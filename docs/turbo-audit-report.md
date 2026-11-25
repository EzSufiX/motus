# Turborepo Configuration Audit

**Date:** 2026-07-13
**Scope:** `turbo.json`, package graph, task dependencies, build order, outputs, cache config, incremental builds, workspace performance.
**Commit:** `1e349cd` (branch `phase-1-foundation`)

## 1. Package Graph

```
@motus/config   (no build script — lint/typecheck only, extended by all tsconfig.json via "extends")
@motus/types    (leaf)
@motus/database (leaf)
        │
        ▼
@motus/auth  ──depends on──▶ @motus/database, @motus/types
@motus/utils ──depends on──▶ @motus/types (dev)
@motus/ui    ──depends on──▶ @motus/types (dev)
        │
        ▼
@motus/api-middleware ──depends on──▶ @motus/auth, @motus/database
        │
        ▼
apps/admin-dashboard  ──▶ @motus/ui, @motus/types, @motus/utils
apps/coach-dashboard  ──▶ @motus/api-middleware, @motus/auth, @motus/database, @motus/ui, @motus/types, @motus/utils
apps/mobile           ──▶ @motus/types, @motus/ui, @motus/utils
```

All internal dependencies use bare `"*"` version ranges. pnpm's default `link-workspace-packages` resolves these to the local workspace packages correctly (confirmed via successful `pnpm build`). No graph cycles detected.

## 2. Build Order (topological, as executed by `^build`)

1. `@motus/types`, `@motus/database` (no internal deps)
2. `@motus/utils`, `@motus/ui`, `@motus/auth` (depend on step 1)
3. `@motus/api-middleware` (depends on `auth` + `database`)
4. `motus-admin-dashboard`, `motus-coach-dashboard`, `motus-mobile` (depend on packages)

Turbo's `dependsOn: ["^build"]` on the `build` and `typecheck` tasks correctly encodes this order — verified via `pnpm build` (9/9 tasks, correct scheduling, no premature app builds) and `pnpm typecheck` (16/16 tasks).

## 3. Findings & Fixes Applied

| #   | Area                            | Finding                                                                                                                                                                                                                                                                                                                                         | Fix                                                                                                                                                                                                                          | Risk                                                                                           |
| --- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Task graph                      | `typecheck` task was **missing entirely** from `turbo.json`; CI ran `pnpm --filter @motus/types exec tsc --noEmit` with `continue-on-error: true` — i.e. typechecking was effectively a no-op for the whole repo except one package, and failures were silently ignored.                                                                        | Added `typecheck` task (`dependsOn: ["^build"]`, caches `*.tsbuildinfo`), added `typecheck` script to every package/app and the root `package.json`, and fixed `ci.yml` to run `pnpm typecheck` without `continue-on-error`. | None — this only makes an existing, unenforced check actually run. No app code changed.        |
| 2   | Task graph                      | `lint` task depended on `^lint` (upstream packages' lint), which is unnecessary — ESLint lints a package's own source only and has no dependency on upstream packages' _lint results_. This serialized lint execution across the dependency graph for no benefit and would fail the whole run if an unrelated upstream package had lint errors. | Removed `dependsOn: ["^lint"]`; kept `outputs: []` (no file outputs, but logs still cached).                                                                                                                                 | None — lint behavior per-package is unchanged; only ordering/parallelism improved.             |
| 3   | Incremental builds              | `@motus/config`'s base `tsconfig.json` (extended by every package/app) lacked `incremental: true`, meaning downstream packages built without incremental type info even though `tsBuildInfoFile` behavior depends on it.                                                                                                                        | Added `incremental: true` to `packages/config/tsconfig.json`.                                                                                                                                                                | None — purely a compiler perf flag; output types unchanged.                                    |
| 4   | Cache outputs                   | `build` task outputs didn't capture `*.tsbuildinfo`, incomplete for restoring incremental state on cache hit.                                                                                                                                                                                                                                   | Added `"*.tsbuildinfo"` to `build` task's `outputs`.                                                                                                                                                                         | None — additive cache capture only.                                                            |
| 5   | Repo bug (blocking `pnpm lint`) | `packages/utils` was missing `.eslintrc.js` (every sibling package has one). ESLint failed with "couldn't find a configuration file," breaking `pnpm lint` for the **entire monorepo** (turbo aborts the whole run on task failure).                                                                                                            | Added `packages/utils/.eslintrc.js` identical to sibling packages (`@motus/config/eslint.js` + `ignorePatterns: ['dist','node_modules']`).                                                                                   | None — restores parity with existing lint config used by every other package; no rule changes. |

## 4. Verified Already-Correct Configuration (no change needed)

- **Outputs glob correctness**: Confirmed via inspection of actual build artifacts that `tsc` (with `outDir: dist`, no explicit `tsBuildInfoFile`) writes `.tsbuildinfo` at the **package root**, not inside `dist/`. The `*.tsbuildinfo` output pattern in `turbo.json` therefore already matches correctly for both `packages/*` and `apps/*`.
- **`dev` task**: correctly marked `cache: false` + `persistent: true`.
- **`clean` task**: correctly marked `cache: false`, independent (no `dependsOn`).
- **`globalDependencies`**: `**/.env.*local` is tracked, invalidating all task hashes on env file changes.
- **Mobile app build output** (`expo export` → `dist/`) is already covered by the `dist/**` output glob.
- **Workspace protocol**: pnpm resolves internal `@motus/*` packages correctly with `"*"` version ranges under default `link-workspace-packages` behavior.

## 5. Recommendations (not applied — out of audit scope / requires explicit approval)

- **CI cache persistence**: `.github/workflows/ci.yml` does not cache `.turbo/` between runs (no `actions/cache` step for it, and no Remote Caching configured). Adding either would speed up CI without changing behavior, but wasn't in scope of `turbo.json` and wasn't requested.
- **Deploy workflows bypass Turbo**: `deploy-admin-dashboard.yml` / `deploy-coach-dashboard.yml` run `pnpm --filter <app> build` directly (not `turbo run build --filter=...` or `pnpm --filter <app>... build`), which does **not** guarantee that dependency packages (`@motus/ui`, `@motus/types`, etc.) are built first via pnpm's own topological build. In this monorepo, package "builds" only produce typed `dist/` output consumed at compile time by Next.js (which bundles via workspace source resolution), so this hasn't caused failures, but it is fragile. Worth a follow-up review since altering deploy workflows is closer to "changing behavior."
- **`workspace:*` protocol**: Consider switching internal dependency version ranges from `"*"` to `"workspace:*"` across all `package.json` files for stronger guarantees against accidentally resolving from a registry. Currently safe due to default pnpm settings, but explicit is more robust. Left unchanged to minimize diff surface per audit scope.
- **Committed pnpm binaries**: `pnpm.exe` / `pnpm8.exe` (~50MB each) are committed at the repo root — unrelated to Turbo but worth flagging for repo hygiene.

## 6. Verification

All three gates were run and passed prior to commit:

```
pnpm build      → 9/9 tasks successful
pnpm lint       → 10/10 tasks successful (pre-existing @typescript-eslint/no-explicit-any warnings only, no errors)
pnpm typecheck  → 16/16 tasks successful
```

Note: `pnpm build` required local Supabase env vars (`apps/coach-dashboard/.env.local`, `apps/admin-dashboard/.env.local`) which were not present in the workspace; these are gitignored and were populated with credentials provided by the user for local verification only — not committed.
