# Setup Guide

This guide walks you through setting up the Motus monorepo for local development.

## Prerequisites

- **Node.js**: version 22 (LTS) or newer
  - The repository uses `.nvmrc` to pin the recommended Node version. If you use `nvm`, run `nvm use` to switch to Node 22.
- **pnpm**: version 8.15.0 or newer
  - The package manager is enforced via `packageManager` in `package.json`.

### Why Node 22?

The repository requires Node 22 because:
- It is the active LTS release with long-term support.
- pnpm 10.x depends on the `node:sqlite` built-in module, which is available unflagged in Node 22.13+ and 23.4+.
- Newer Node versions (such as 23.3.0) may lack `node:sqlite` and cause `pnpm install` to fail with `ERR_UNKNOWN_BUILTIN_MODULE`.

## Install Commands

1. **Clone the repository** and open it in your terminal.
2. **Install pnpm** if you don't have it already:
   ```bash
   npm install -g pnpm@8.15.0
   ```
   or use the latest compatible version:
   ```bash
   npm install -g pnpm@latest
   ```
3. **Install project dependencies**:
   ```bash
   pnpm install
   ```
4. **Set up the database** (if you have a PostgreSQL instance running):
   ```bash
   cp .env.example .env
   ```
   Then update the `DATABASE_URL` in `.env` and run:
   ```bash
   pnpm prisma generate
   pnpm prisma migrate dev
   ```

## Environment Variables

Copy `.env.example` to `.env` and fill in the required values:

```bash
cp .env.example .env
```

### Required for local development

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string. Example: `postgresql://user:password@localhost:5432/motus` |
| `NEXT_PUBLIC_SUPABASE_URL` | Public Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public Supabase anonymous key. |
| `SUPABASE_URL` | Supabase project URL (server-side). |
| `SUPABASE_ANON_KEY` | Supabase anonymous key (server-side). |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key for server-side operations. |
| `NEXT_PUBLIC_API_URL` | Base URL for the API. Example: `http://localhost:3000/api` |
| `NEXT_PUBLIC_APP_URL` | Base URL for the coach dashboard. Example: `http://localhost:3000` |

### Optional (for production features)

| Variable | Description |
|----------|-------------|
| `SMTP_HOST` | SMTP server host for transactional emails. |
| `SMTP_PORT` | SMTP server port. |
| `SMTP_USER` | SMTP username. |
| `SMTP_PASSWORD` | SMTP password. |
| `AWS_ACCESS_KEY_ID` | AWS access key for S3 storage. |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key for S3 storage. |
| `AWS_REGION` | AWS region for S3 storage. |
| `AWS_S3_BUCKET` | S3 bucket name for uploads. |
| `ENABLE_BILLING` | Set to `true` to enable billing features. |
| `ENABLE_SOCIAL` | Set to `true` to enable social features. |
| `ENABLE_AI` | Set to `true` to enable AI features. |

## How to Start Each App

### All apps at once

```bash
pnpm dev
```

This uses Turborepo to start every app in the monorepo in parallel.

### Coach Dashboard (Next.js)

```bash
cd apps/coach-dashboard
pnpm dev
```

The coach dashboard will be available at `http://localhost:3000` by default.

### Admin Dashboard (Next.js)

```bash
cd apps/admin-dashboard
pnpm dev
```

The admin dashboard will be available at `http://localhost:3001` by default, or the next available port.

### Mobile App (Expo)

```bash
cd apps/mobile
pnpm start
```

This starts the Expo development server. From there you can run:

```bash
pnpm android
pnpm ios
pnpm web
```

> **Note:** The mobile app is aligned to Expo SDK 51. Do not install Expo SDK 52 or newer packages manually, or you will introduce peer dependency conflicts.

## Useful Commands

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all apps in development mode. |
| `pnpm build` | Build all apps for production. |
| `pnpm lint` | Run linting across all packages. |
| `pnpm format` | Format all files with Prettier. |
| `pnpm clean` | Remove all build outputs and `node_modules`. |
| `pnpm prisma generate` | Generate the Prisma client. |
| `pnpm prisma migrate dev` | Run Prisma migrations in development. |
| `pnpm prisma studio` | Open the Prisma database UI. |

## Common Troubleshooting

### `pnpm install` fails with `ERR_UNKNOWN_BUILTIN_MODULE: node:sqlite`

**Cause:** Your Node.js version is too old or is a non-LTS version (e.g., 23.3.0) that does not expose `node:sqlite` without an experimental flag.

**Fix:**
1. Install Node 22 LTS (22.13.0 or newer) from [nodejs.org](https://nodejs.org/).
2. Reinstall pnpm globally:
   ```bash
   npm install -g pnpm@latest
   ```
3. Run `pnpm install` again.

### `pnpm` is not recognized

**Fix:** Install pnpm globally:
```bash
npm install -g pnpm@8.15.0
```

If you already installed pnpm but it is not found, add the npm global bin directory to your `PATH`.

### Peer dependency conflicts in `apps/mobile`

**Cause:** The mobile app is aligned to Expo SDK 51. Mixing Expo SDK 51 and SDK 52/57 packages causes peer dependency errors.

**Fix:**
1. Do not manually upgrade `expo` or `expo-*` packages in `apps/mobile`.
2. If you already did, run:
   ```bash
   cd apps/mobile
   pnpm install
   ```
   or use the Expo CLI to install compatible versions:
   ```bash
   cd apps/mobile
   npx expo install --fix
   ```

### `File '@motus/config/tsconfig.json' not found` or TypeScript errors

**Cause:** Workspace dependencies are not linked correctly.

**Fix:**
```bash
pnpm install
```

If the issue persists, clear the lockfile and reinstall:
```bash
pnpm clean
pnpm install
```

### Database connection errors

**Cause:** PostgreSQL is not running or `DATABASE_URL` is incorrect.

**Fix:**
1. Start a local PostgreSQL instance.
2. Ensure `DATABASE_URL` in `.env` points to the correct database.
3. Run `pnpm prisma migrate dev` to apply migrations.

### Changes in `packages/*` are not reflected in `apps/*`

**Fix:**
1. Build the package:
   ```bash
   cd packages/<package-name>
   pnpm build
   ```
2. If the package does not have a build script, restart the app you are developing.

### `next dev` fails with port already in use

**Fix:**
1. Stop the running Next.js dev server.
2. Or start the app on a different port:
   ```bash
   pnpm dev -- --port 3002
   ```

### Mobile app fails to start with `npx expo install` errors

**Fix:**
1. Ensure you are in `apps/mobile`.
2. Install Expo-compatible dependencies:
   ```bash
   npx expo install --fix
   ```
3. If the issue persists, reinstall the mobile dependencies:
   ```bash
   cd apps/mobile
   rm -rf node_modules
   pnpm install
   ```
