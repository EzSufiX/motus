# Architecture

## Overview

Motus is a monorepo-based fitness platform built with Turborepo, pnpm, and TypeScript. The architecture follows a modular design with shared packages and platform-specific applications.

## Monorepo Structure

```
motus/
├── apps/                    # Platform-specific applications
│   ├── mobile/             # React Native (Expo) mobile app
│   ├── coach-dashboard/    # Next.js coach dashboard
│   └── admin-dashboard/    # Next.js admin dashboard
├── packages/               # Shared packages
│   ├── ui/                # UI components
│   ├── types/             # TypeScript types
│   ├── config/            # Shared configurations
│   └── utils/             # Utility functions
```

## Technology Stack

### Core Infrastructure
- **Monorepo Management**: Turborepo for build orchestration and caching
- **Package Manager**: pnpm for efficient dependency management
- **Language**: TypeScript across all packages
- **Code Quality**: ESLint, Prettier, Husky, lint-staged

### Mobile Application
- **Framework**: React Native
- **Tooling**: Expo SDK
- **Routing**: Expo Router (file-based routing)
- **Styling**: React Native StyleSheet
- **State Management**: React Context API (extensible to Redux/Zustand)

### Web Applications
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Routing**: Next.js App Router
- **State Management**: React Context API (extensible to Redux/Zustand)

## Package Dependencies

### @motus/config
Shared configuration for ESLint, Prettier, and TypeScript. Ensures consistency across all packages.

### @motus/types
Shared TypeScript type definitions:
- User types (User, CreateUserData, UpdateUserData)
- Workout types (Workout, CreateWorkoutData, UpdateWorkoutData)
- Exercise types (Exercise, ExerciseTemplate)
- Common types (ApiResponse, PaginatedResponse, UserRole, Status)

### @motus/ui
Shared UI components designed to work across React Native and web platforms:
- Button (with variants: primary, secondary, danger)
- Card (container component)
- Input (text input with styling)

### @motus/utils
Shared utility functions:
- Date formatting and manipulation (using date-fns)
- Validation (email, password, phone)
- Formatting (name, currency, text truncation)

## Build Pipeline

Turborepo manages the build pipeline with the following tasks:
- **build**: Builds all packages and apps in dependency order
- **dev**: Runs development servers for all apps
- **lint**: Runs ESLint across all packages
- **clean**: Removes build artifacts

## Code Organization

### Apps
Each app is self-contained with its own:
- package.json with specific dependencies
- tsconfig.json extending @motus/config
- Platform-specific configuration (next.config.js, app.json, etc.)

### Packages
Packages are designed to be:
- Platform-agnostic where possible
- Minimal dependencies
- Clear export structure via index files

## Data Flow

```
┌─────────────────┐
│   Mobile App    │
│   (React Native)│
└────────┬────────┘
         │
         ├─────────────┐
         │             │
         ▼             ▼
┌──────────────┐ ┌──────────────┐
│ @motus/ui    │ │ @motus/types │
└──────────────┘ └──────────────┘
         │             │
         └──────┬──────┘
                ▼
         ┌──────────────┐
         │ @motus/utils │
         └──────────────┘

┌─────────────────┐
│ Coach Dashboard │
│   (Next.js)     │
└────────┬────────┘
         │
         ├─────────────┐
         │             │
         ▼             ▼
┌──────────────┐ ┌──────────────┐
│ @motus/ui    │ │ @motus/types │
└──────────────┘ └──────────────┘
         │             │
         └──────┬──────┘
                ▼
         ┌──────────────┐
         │ @motus/utils │
         └──────────────┘
```

## Deployment Strategy

### Mobile App
- Built with Expo
- Deployed via Expo Application Services (EAS)
- Supports iOS and Android platforms

### Web Dashboards
- Built with Next.js
- Deployed to Vercel
- Automatic deployments via GitHub Actions on main branch

## Development Workflow

1. **Feature Development**: Work in feature branches
2. **Code Quality**: Pre-commit hooks run linting and formatting
3. **CI/CD**: GitHub Actions run linting, type checking, and builds
4. **Deployment**: Automatic deployment to Vercel on merge to main

## Scalability Considerations

- **Monorepo**: Easy to add new apps or packages
- **Shared Packages**: Reduce code duplication
- **Type Safety**: TypeScript ensures type consistency
- **Build Caching**: Turborepo caches build artifacts for faster builds
- **Parallel Execution**: Turborepo runs tasks in parallel where possible

## Security Considerations

- Environment variables managed via .env files
- Secrets stored in GitHub Secrets for CI/CD
- API keys not committed to repository
- Dependency auditing via pnpm audit
