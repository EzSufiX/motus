# Development Guide

## Overview

This document provides guidelines and best practices for developing the Motus fitness platform.

## Getting Started

### Prerequisites
- Node.js >= 18.0.0
- pnpm >= 8.0.0
- Git
- VS Code (recommended)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd motus
```

2. Install dependencies:
```bash
pnpm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Initialize Husky:
```bash
pnpm prepare
```

## Development Workflow

### Branch Strategy

- `main` - Production-ready code
- `develop` - Integration branch for features
- `feature/*` - Feature branches
- `bugfix/*` - Bug fix branches
- `hotfix/*` - Emergency fixes for production

### Creating a Feature Branch

```bash
git checkout develop
git pull origin develop
git checkout -b feature/your-feature-name
```

### Commit Guidelines

Follow conventional commits:
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting)
- `refactor:` - Code refactoring
- `test:` - Adding tests
- `chore:` - Maintenance tasks

Examples:
```bash
git commit -m "feat: add workout assignment feature"
git commit -m "fix: resolve authentication token expiration"
git commit -m "docs: update API documentation"
```

### Pull Request Process

1. Update your branch:
```bash
git fetch origin
git rebase origin/develop
```

2. Create a pull request to `develop`
3. Ensure all CI checks pass
4. Request review from team members
5. Address review feedback
6. Merge after approval

## Code Style

### TypeScript

- Use strict TypeScript mode
- Avoid `any` types
- Use interfaces for object shapes
- Use type aliases for unions and primitives
- Add JSDoc comments for complex functions

Example:
```typescript
interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

type UserRole = 'admin' | 'coach' | 'athlete';

async function getUserById(id: string): Promise<User> {
  // Implementation
}
```

### React/React Native

- Use functional components with hooks
- Prefer hooks over class components
- Use TypeScript for props
- Keep components small and focused
- Use memoization for expensive computations

Example:
```typescript
interface ButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ title, onPress, disabled }) => {
  return (
    <button onClick={onPress} disabled={disabled}>
      {title}
    </button>
  );
};
```

### File Naming

- Components: PascalCase (e.g., `Button.tsx`)
- Utilities: camelCase (e.g., `formatDate.ts`)
- Types: PascalCase (e.g., `User.ts`)
- Hooks: camelCase with `use` prefix (e.g., `useAuth.ts`)

### Folder Structure

```
src/
├── components/     # Reusable components
├── hooks/         # Custom hooks
├── services/      # API services
├── utils/         # Utility functions
├── types/         # Type definitions
├── constants/     # Constants
└── styles/        # Styles
```

## Testing

### Unit Tests

Write unit tests for:
- Utility functions
- Custom hooks
- Pure functions
- Business logic

Example (using Jest):
```typescript
import { formatDate } from './date';

describe('formatDate', () => {
  it('should format date correctly', () => {
    const date = new Date('2024-01-01');
    expect(formatDate(date)).toBe('Jan 1, 2024');
  });
});
```

### Integration Tests

Write integration tests for:
- API endpoints
- Component interactions
- Data flow

### E2E Tests

Write E2E tests for:
- Critical user flows
- Authentication
- Workout creation and tracking

## Package Development

### Creating a New Package

1. Create package directory:
```bash
mkdir packages/new-package
cd packages/new-package
```

2. Initialize package:
```bash
pnpm init
```

3. Configure package.json:
```json
{
  "name": "@motus/new-package",
  "version": "0.0.1",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts"
}
```

4. Add TypeScript config:
```json
{
  "extends": "@motus/config/tsconfig.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

5. Create source files and index.ts

### Package Dependencies

- Use workspace packages with `*` version
- External dependencies should use specific versions
- Keep dependencies minimal

## App Development

### Mobile App (Expo)

- Use Expo Router for navigation
- Follow Expo best practices
- Test on both iOS and Android
- Use Expo Go for development

### Next.js Apps

- Use App Router
- Use Server Components where possible
- Optimize images and fonts
- Use environment variables for secrets

## API Development

### API Routes

Create API routes in `apps/coach-dashboard/src/app/api/`:

```typescript
// apps/coach-dashboard/src/app/api/users/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
  const users = await getUsers();
  return NextResponse.json({ data: users });
}

export async function POST(request: Request) {
  const data = await request.json();
  const user = await createUser(data);
  return NextResponse.json({ data: user }, { status: 201 });
}
```

### Error Handling

Use consistent error responses:

```typescript
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const data = await fetchData();
    return NextResponse.json({ data });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch data' },
      { status: 500 }
    );
  }
}
```

## Debugging

### VS Code Configuration

Install recommended extensions:
- ESLint
- Prettier
- TypeScript
- Tailwind CSS IntelliSense
- Expo

### Debugging Next.js

Use VS Code debugger with launch configuration:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js: debug server-side",
      "type": "node-terminal",
      "request": "launch",
      "command": "pnpm dev"
    }
  ]
}
```

### Debugging Expo

Use Expo DevTools:
- Run `pnpm --filter motus-mobile dev`
- Open Expo DevTools from terminal
- Use React Native Debugger

## Performance

### Best Practices

- Use React.memo for expensive components
- Implement code splitting
- Optimize images
- Use lazy loading
- Minimize re-renders
- Use useCallback and useMemo

### Monitoring

- Use React DevTools Profiler
- Monitor bundle size
- Track API response times
- Use performance monitoring tools

## Security

### Best Practices

- Never commit secrets
- Use environment variables
- Validate all inputs
- Sanitize user data
- Implement rate limiting
- Use HTTPS in production
- Keep dependencies updated

### Environment Variables

Create `.env.local` for local development:
```env
DATABASE_URL=your-database-url
JWT_SECRET=your-jwt-secret
API_KEY=your-api-key
```

## Troubleshooting

### Common Issues

**pnpm install fails**
```bash
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

**TypeScript errors**
```bash
pnpm --filter @motus/types exec tsc --noEmit
```

**Build fails**
```bash
pnpm clean
pnpm build
```

**Husky hooks not running**
```bash
pnpm prepare
```

## Resources

### Documentation
- [Turborepo](https://turbo.build/repo/docs)
- [Expo](https://docs.expo.dev/)
- [Next.js](https://nextjs.org/docs)
- [React Native](https://reactnative.dev/)
- [TypeScript](https://www.typescriptlang.org/docs/)

### Tools
- [pnpm](https://pnpm.io/)
- [ESLint](https://eslint.org/)
- [Prettier](https://prettier.io/)
- [Husky](https://typicode.github.io/husky/)

## Contributing

See [Contributing.md](./Contributing.md) for contribution guidelines.
