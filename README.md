# Motus

A monorepo for the Motus fitness platform, featuring a React Native mobile app and Next.js dashboards for coaches and admins.

## Tech Stack

- **Monorepo Management**: Turborepo
- **Package Manager**: pnpm
- **Language**: TypeScript
- **Mobile**: React Native with Expo
- **Web Dashboards**: Next.js 14
- **Styling**: Tailwind CSS (web), React Native StyleSheet (mobile)
- **Linting**: ESLint
- **Formatting**: Prettier

## Project Structure

```
motus/
├── apps/
│   ├── mobile/              # React Native mobile app (Expo)
│   ├── coach-dashboard/     # Next.js coach dashboard
│   └── admin-dashboard/     # Next.js admin dashboard
├── packages/
│   ├── ui/                  # Shared UI components
│   ├── types/               # Shared TypeScript types
│   ├── config/              # Shared ESLint, Prettier, TypeScript configs
│   └── utils/               # Shared utility functions
├── docs/                    # Documentation
├── .github/                 # GitHub workflows
├── package.json             # Root package.json
├── turbo.json               # Turborepo configuration
└── pnpm-workspace.yaml      # pnpm workspace configuration
```

## Prerequisites

- Node.js >= 18.0.0
- pnpm >= 8.0.0

## Installation

1. Install dependencies:

```bash
pnpm install
```

## Development

### Run all apps in development mode:

```bash
pnpm dev
```

### Run specific apps:

**Mobile app (Expo):**

```bash
pnpm --filter motus-mobile dev
```

**Coach Dashboard:**

```bash
pnpm --filter motus-coach-dashboard dev
```

**Admin Dashboard:**

```bash
pnpm --filter motus-admin-dashboard dev
```

## Building

### Build all apps:

```bash
pnpm build
```

### Build specific apps:

```bash
pnpm --filter motus-coach-dashboard build
pnpm --filter motus-admin-dashboard build
pnpm --filter motus-mobile build
```

## Linting

### Lint all packages and apps:

```bash
pnpm lint
```

### Lint specific package/app:

```bash
pnpm --filter @motus/ui lint
```

## Formatting

Format all files:

```bash
pnpm format
```

## Clean

Remove build artifacts and node_modules:

```bash
pnpm clean
```

## Packages

### @motus/ui

Shared UI components that work across React Native and web platforms.

### @motus/types

Shared TypeScript type definitions used across all apps.

### @motus/config

Shared configuration files for ESLint, Prettier, and TypeScript.

### @motus/utils

Shared utility functions for date formatting, validation, and more.

## Apps

### Mobile App

Built with React Native and Expo Router for file-based routing.

**Features:**

- Tab navigation (Home, Workouts, Profile)
- Shared UI components from @motus/ui
- Shared types from @motus/types

**Development:**

```bash
pnpm --filter motus-mobile dev
```

### Coach Dashboard

Next.js 14 app for coaches to manage athletes and workouts.

**Features:**

- App Router with TypeScript
- Tailwind CSS for styling
- Shared types and utilities

**Development:**

```bash
pnpm --filter motus-coach-dashboard dev
```

### Admin Dashboard

Next.js 14 app for platform administration.

**Features:**

- App Router with TypeScript
- Tailwind CSS for styling
- Shared types and utilities

**Development:**

```bash
pnpm --filter motus-admin-dashboard dev
```

## Turborepo

This monorepo uses Turborepo for efficient builds and caching. The `turbo.json` file defines the pipeline for build, dev, and lint tasks.

## Workspace Configuration

The monorepo uses pnpm workspaces defined in `pnpm-workspace.yaml`. This allows for efficient dependency management and hoisting.

## License

Private
