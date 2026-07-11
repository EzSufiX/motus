# Database

## Overview

This document outlines the database schema and design for the Motus fitness platform.

## Database Technology

**Recommended**: PostgreSQL
- ACID compliance
- JSON support for flexible data
- Strong relational capabilities
- Excellent TypeScript support via ORMs

**Alternative**: MongoDB
- Flexible schema
- Good for rapid prototyping
- JSON-native storage

## Schema Design

### Users Table

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'coach', 'athlete')),
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'pending')),
  avatar_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

### Workouts Table

```sql
CREATE TABLE workouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  duration INTEGER NOT NULL, -- in minutes
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'pending', 'completed')),
  scheduled_date TIMESTAMP NOT NULL,
  completed_date TIMESTAMP,
  coach_id UUID NOT NULL REFERENCES users(id),
  athlete_id UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_workouts_coach ON workouts(coach_id);
CREATE INDEX idx_workouts_athlete ON workouts(athlete_id);
CREATE INDEX idx_workouts_scheduled ON workouts(scheduled_date);
```

### Exercises Table

```sql
CREATE TABLE exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_id UUID NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  sets INTEGER NOT NULL,
  reps INTEGER NOT NULL,
  weight DECIMAL(10, 2), -- in kg
  duration INTEGER, -- in seconds
  rest_time INTEGER NOT NULL, -- in seconds
  notes TEXT,
  order_index INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_exercises_workout ON exercises(workout_id);
```

### Exercise Templates Table

```sql
CREATE TABLE exercise_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('strength', 'cardio', 'flexibility', 'balance')),
  description TEXT,
  muscle_groups JSONB, -- Array of muscle group strings
  equipment JSONB, -- Array of equipment strings
  default_sets INTEGER NOT NULL,
  default_reps INTEGER NOT NULL,
  default_rest_time INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_exercise_templates_type ON exercise_templates(type);
```

### Workout Templates Table

```sql
CREATE TABLE workout_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  duration INTEGER NOT NULL, -- in minutes
  exercises JSONB NOT NULL, -- Array of exercise configurations
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Relationships

- **Users** can be coaches or athletes
- **Workouts** belong to one coach and one athlete
- **Exercises** belong to one workout
- **Exercise Templates** are reusable exercise definitions
- **Workout Templates** are reusable workout definitions

## Data Access Patterns

### ORM Recommendation

**Prisma** - Type-safe ORM with excellent TypeScript support

```typescript
// Example Prisma schema
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  password  String
  firstName String
  lastName  String
  role      UserRole
  status    Status   @default(ACTIVE)
  avatar    String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  workoutsAsCoach   Workout[] @relation("CoachWorkouts")
  workoutsAsAthlete Workout[] @relation("AthleteWorkouts")
}

model Workout {
  id           String    @id @default(uuid())
  name         String
  description  String?
  duration     Int
  status       Status    @default(ACTIVE)
  scheduledAt DateTime
  completedAt  DateTime?
  coachId      String
  athleteId    String
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

  coach   User      @relation("CoachWorkouts", fields: [coachId], references: [id])
  athlete User      @relation("AthleteWorkouts", fields: [athleteId], references: [id])
  exercises Exercise[]
}

model Exercise {
  id         String   @id @default(uuid())
  workoutId  String
  name       String
  description String?
  sets       Int
  reps       Int
  weight     Decimal?
  duration   Int?
  restTime   Int
  notes      String?
  orderIndex Int
  createdAt  DateTime @default(now())

  workout Workout @relation(fields: [workoutId], references: [id], onDelete: Cascade)
}

enum UserRole {
  ADMIN
  COACH
  ATHLETE
}

enum Status {
  ACTIVE
  INACTIVE
  PENDING
  COMPLETED
}
```

## Migration Strategy

- Use database migrations for schema changes
- Version control all migrations
- Test migrations in development before production
- Backup database before major migrations

## Performance Considerations

- Add indexes on frequently queried columns
- Use connection pooling
- Implement caching for frequently accessed data
- Consider read replicas for high-traffic scenarios
- Monitor query performance

## Backup Strategy

- Daily automated backups
- Point-in-time recovery capability
- Backups stored in multiple regions
- Regular restore testing

## Security

- Use parameterized queries to prevent SQL injection
- Encrypt sensitive data at rest
- Implement row-level security for multi-tenancy
- Regular security audits
- Limit database access to application servers only
