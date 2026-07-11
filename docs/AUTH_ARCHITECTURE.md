# Authentication Architecture

## Overview

This document explains the architectural decisions for implementing authentication using Supabase Auth and Prisma in the Motus fitness platform.

## Technology Choices

### Why Supabase Auth?

**Decision**: Use Supabase Auth for authentication management.

**Rationale**:
- **Managed Service**: Supabase handles authentication infrastructure, reducing maintenance overhead
- **Security**: Built-in security features including password hashing, session management, and email verification
- **Multi-platform Support**: Works seamlessly across web (Next.js) and mobile (React Native) applications
- **OAuth Integration**: Easy integration with social providers (Google, Apple, etc.) for future features
- **Real-time**: Built-in real-time capabilities for future collaboration features
- **Cost-effective**: Generous free tier for development and early production

**Trade-offs**:
- Vendor lock-in to Supabase platform
- Requires internet connection for authentication operations
- Less control over authentication infrastructure

### Why Prisma?

**Decision**: Use Prisma ORM for database access.

**Rationale**:
- **Type Safety**: Full TypeScript support with auto-generated types
- **Developer Experience**: Intuitive API and excellent tooling
- **Migration System**: Built-in migration management with version control
- **Performance**: Optimized queries with connection pooling
- **Multi-database Support**: Can switch databases without changing application code
- **Monorepo Friendly**: Works well with Turborepo and pnpm workspaces

**Trade-offs**:
- Additional build step for generating client
- Learning curve for team members unfamiliar with Prisma
- Slight overhead compared to raw SQL

### Why Separate Profile Table?

**Decision**: Create a separate `Profile` table instead of extending Supabase's `auth.users` table.

**Rationale**:
- **Separation of Concerns**: Authentication data (Supabase) separate from application data (Prisma)
- **Flexibility**: Can modify application schema without affecting authentication
- **Migration Safety**: Supabase manages auth schema; we manage application schema
- **Data Ownership**: Full control over profile data structure
- **Backup Strategy**: Can backup application data independently

**Architecture**:
```
Supabase Auth (auth.users)
    ↓ (userId)
Prisma Profile (profiles)
    ↓ (relations)
Workouts, Exercises, etc.
```

## Architecture Design

### Package Structure

```
packages/
├── database/          # Prisma schema and client
│   ├── prisma/
│   │   └── schema.prisma
│   └── src/
│       └── index.ts   # Prisma client export
└── auth/              # Supabase integration
    ├── src/
    │   ├── supabase.ts      # Supabase client
    │   ├── auth.types.ts    # TypeScript types
    │   ├── auth.service.ts  # Authentication logic
    │   └── hooks/
    │       └── useAuth.ts   # React hook
```

**Rationale**:
- **Separation**: Database and authentication concerns in separate packages
- **Reusability**: Both packages can be used by any app in the monorepo
- **Testing**: Each package can be tested independently
- **Dependency Management**: Clear dependency graph between packages

### Database Schema

#### Profile Model

```prisma
model Profile {
  id            String    @id @default(uuid())
  userId        String    @unique // References Supabase auth.users.id
  email         String
  firstName     String?
  lastName      String?
  role          UserRole  @default(ATHLETE)
  status        Status    @default(ACTIVE)
  avatarUrl     String?
  phoneNumber   String?
  dateOfBirth   DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  // Relations
  workoutsAsCoach   Workout[] @relation("CoachWorkouts")
  workoutsAsAthlete Workout[] @relation("AthleteWorkouts")
  workoutTemplates  WorkoutTemplate[]
}
```

**Design Decisions**:
- **userId as unique**: One-to-one mapping with Supabase user
- **Role enum**: Type-safe role management (ADMIN, COACH, ATHLETE)
- **Status enum**: Account status tracking (ACTIVE, INACTIVE, PENDING, COMPLETED)
- **Timestamps**: Created and updated timestamps for auditing
- **Relations**: Pre-defined relationships for future features

**Why UUIDs?**
- Globally unique identifiers
- No sequential information leakage
- Works well with distributed systems
- Supabase uses UUIDs by default

### Authentication Flow

#### Registration Flow

```
1. User submits registration form
   ↓
2. Supabase Auth creates user in auth.users
   ↓
3. Profile created in Prisma database
   ↓
4. Session returned to client
   ↓
5. User redirected to dashboard
```

**Rationale**:
- Supabase handles password security and user creation
- Profile creation happens after successful auth user creation
- Transaction-like behavior ensures data consistency
- Session established immediately for seamless UX

#### Login Flow

```
1. User submits credentials
   ↓
2. Supabase Auth validates credentials
   ↓
3. Profile fetched from Prisma
   ↓
4. Session built from auth user + profile
   ↓
5. Session returned to client
```

**Rationale**:
- Supabase handles credential validation
- Profile enrichment provides application-specific data
- Single API call for complete user data
- Session includes both auth and profile data

### API Design

#### RESTful Endpoints

```
POST /api/auth/login
POST /api/auth/register
POST /api/auth/logout
GET  /api/auth/session
POST /api/auth/reset-password
```

**Rationale**:
- RESTful conventions for predictability
- Separate endpoints for each operation
- Consistent error handling
- Easy to test and document

#### Response Format

```typescript
{
  data: {
    user: AuthUser,
    accessToken: string
  }
}
```

**Rationale**:
- Consistent response structure
- Data wrapped in `data` key for extensibility
- Includes user and token in single response
- Matches API documentation standards

### Client-Side Integration

#### React Hook (useAuth)

```typescript
const {
  session,
  loading,
  error,
  signIn,
  signUp,
  signOut,
  refreshSession,
  resetPassword,
  updatePassword,
  isAuthenticated
} = useAuth();
```

**Rationale**:
- Single hook for all auth operations
- Automatic session management
- Loading states for better UX
- Error handling built-in
- Type-safe with TypeScript

**Design Decisions**:
- **Session State**: Managed in React state for reactivity
- **Auto-refresh**: Can be extended to auto-refresh tokens
- **Error State**: Centralized error handling
- **Loading State**: Prevents race conditions

## Security Considerations

### Token Management

**Decision**: Use Supabase's built-in token management.

**Rationale**:
- Supabase handles token rotation automatically
- Secure token storage (httpOnly cookies for web, secure storage for mobile)
- Automatic token refresh when expired
- Built-in CSRF protection

### Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
DATABASE_URL=your-database-url
```

**Rationale**:
- Separate public and private keys
- Public keys for client-side operations
- Private keys for server-side operations
- Never commit secrets to repository

### Password Security

**Decision**: Let Supabase handle password hashing.

**Rationale**:
- Supabase uses industry-standard bcrypt
- Automatic salt generation
- No need to implement password hashing
- Security handled by experts

### Role-Based Access Control

**Decision**: Store roles in Profile table, validate on server.

**Rationale**:
- Application-specific roles (not Supabase roles)
- Easy to modify role structure
- Server-side validation prevents privilege escalation
- Can implement custom role logic

## Scalability Considerations

### Database Connection Pooling

**Decision**: Use Prisma's built-in connection pooling.

**Rationale**:
- Efficient connection reuse
- Handles concurrent requests
- Configurable pool size
- Automatic connection management

### Session Storage

**Decision**: Use Supabase's session storage.

**Rationale**:
- Managed by Supabase
- Automatic cleanup
- No additional infrastructure
- Scales with Supabase

### Caching Strategy

**Decision**: Cache profile data in session.

**Rationale**:
- Reduces database queries
- Faster response times
- Session already contains profile data
- Can be extended with Redis for distributed caching

## Migration Strategy

### Database Migrations

**Decision**: Use Prisma migrations.

**Rationale**:
- Version-controlled schema changes
- Rollback capability
- Team collaboration
- Production safety

### Supabase Setup

**Decision**: Manual Supabase project setup.

**Rationale**:
- One-time setup per environment
- Supabase handles auth schema
- No migration needed for auth
- Clear separation of concerns

## Testing Strategy

### Unit Tests

- Test auth service methods
- Test profile creation
- Test session building
- Test error handling

### Integration Tests

- Test API endpoints
- Test database operations
- Test Supabase integration
- Test auth flows

### E2E Tests

- Test registration flow
- Test login flow
- Test logout flow
- Test password reset

## Future Enhancements

### Social Auth

**Planned**: Add Google, Apple, Facebook login.

**Implementation**:
- Enable providers in Supabase
- Add social auth methods to auth service
- Update UI with social login buttons
- Handle profile creation for social users

### Two-Factor Authentication

**Planned**: Add 2FA for enhanced security.

**Implementation**:
- Enable 2FA in Supabase
- Add verification steps to auth flow
- Update UI for 2FA input
- Handle backup codes

### Session Management

**Planned**: Add session management UI.

**Implementation**:
- List active sessions
- Revoke sessions
- Session timeout configuration
- Multi-device support

## Monitoring and Logging

### Auth Events

**Decision**: Log authentication events for monitoring.

**Rationale**:
- Track login attempts
- Detect suspicious activity
- Audit trail for compliance
- Debug authentication issues

### Error Tracking

**Decision**: Integrate with error tracking service.

**Rationale**:
- Capture auth errors in production
- Alert on authentication failures
- Debug user-reported issues
- Monitor auth service health

## Performance Optimization

### Query Optimization

**Decision**: Use Prisma's query optimization.

**Rationale**:
- Select only needed fields
- Use relations efficiently
- Implement pagination
- Cache frequently accessed data

### Session Refresh

**Decision**: Implement lazy token refresh.

**Rationale**:
- Refresh only when needed
- Reduce unnecessary API calls
- Better performance
- Improved UX

## Conclusion

This authentication architecture provides a secure, scalable, and maintainable solution for the Motus fitness platform. By leveraging Supabase Auth for authentication and Prisma for data management, we achieve a separation of concerns that allows each service to excel at its specific responsibility while maintaining type safety and developer experience throughout the monorepo.

The architecture is designed to:
- Scale with user growth
- Maintain security best practices
- Provide excellent developer experience
- Support future feature additions
- Enable independent testing of components
- Facilitate team collaboration

All decisions are documented to provide context for future modifications and to help new team members understand the rationale behind the architecture.
