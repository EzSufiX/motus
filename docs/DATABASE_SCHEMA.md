# Database Schema Design

## Overview

This document explains the architectural decisions for the PostgreSQL schema design for the Motus fitness platform, designed using Prisma ORM.

## Schema Overview

The schema consists of the following core entities:

### Core Models
- **Profile** - User profiles linked to Supabase Auth
- **Organization** - Multi-tenant organization support
- **Team** - Teams within organizations

### Training Models
- **TrainingPlan** - Structured training programs
- **TrainingSession** - Individual workout sessions
- **SessionExercise** - Exercises within sessions
- **ExerciseTemplate** - Reusable exercise definitions
- **TrainingPlanTemplate** - Reusable training plan definitions

### AI Models
- **AIConversation** - AI chat conversations
- **AIMessage** - Individual messages within conversations

### Notification Models
- **Notification** - User notifications

### Subscription Models
- **Subscription** - User and organization subscriptions

### Analytics Models
- **AnalyticsEvent** - Event tracking for analytics

## Architectural Decisions

### 1. Profile Model

**Design**: Extended user profile linked to Supabase Auth.

**Rationale**:
- **Separation of Concerns**: Authentication (Supabase) separate from application data (Prisma)
- **Flexibility**: Can modify application schema without affecting authentication
- **Security**: Sensitive auth data managed by Supabase, application data by us
- **Migration Safety**: Independent schema evolution

**Key Fields**:
- `userId` - Unique reference to Supabase auth.users
- `organizationId` - Optional organization membership
- `teamId` - Optional team membership
- `role` - Role-based access control (ADMIN, COACH, ATHLETE)
- `status` - Account status tracking

**Relations**:
- Organization and Team for multi-tenancy
- Training plans and sessions for coaching
- Templates for content creation
- AI conversations and notifications for engagement
- Subscription for billing

**Why UUIDs?**
- Globally unique identifiers
- No sequential information leakage
- Works well with distributed systems
- Supabase uses UUIDs by default

### 2. Organization Model

**Design**: Multi-tenant organization support with subscription tiers.

**Rationale**:
- **B2B Support**: Enables gym chains, sports teams, and corporate wellness programs
- **Scalability**: Separate billing and management per organization
- **Data Isolation**: Teams and profiles scoped to organizations
- **Subscription Management**: Tier-based pricing and feature access

**Key Fields**:
- `slug` - URL-friendly unique identifier
- `subscriptionTier` - FREE, BASIC, PRO, ENTERPRISE
- `subscriptionExpiresAt` - Subscription expiration tracking
- `logoUrl`, `websiteUrl` - Branding

**Relations**:
- Profiles - Organization members
- Teams - Organization teams
- Subscription - Organization billing

**Why Slug?**
- URL-friendly identifiers
- Human-readable
- SEO-friendly
- No UUID exposure in URLs

### 3. Team Model

**Design**: Teams within organizations for group management.

**Rationale**:
- **Group Training**: Support for team-based training programs
- **Hierarchical Structure**: Organization → Team → Profile
- **Scalability**: Large organizations can have multiple teams
- **Flexibility**: Teams can be sports teams, departments, or groups

**Key Fields**:
- `slug` - Team identifier (unique within organization)
- `organizationId` - Required parent organization
- `logoUrl` - Team branding

**Constraints**:
- Unique constraint on [organizationId, slug] ensures team names are unique within organizations

**Cascade Delete**:
- Deleting an organization cascades to teams
- Teams can be deleted independently without affecting profiles

### 4. TrainingPlan Model

**Design**: Structured training programs assigned by coaches to athletes.

**Rationale**:
- **Program Structure**: Multi-week training programs
- **Coach-Athlete Relationship**: Clear assignment model
- **Progress Tracking**: Plans can be tracked over time
- **Reusability**: Templates can be used to create plans

**Key Fields**:
- `duration` - Plan duration in weeks
- `sessionsPerWeek` - Training frequency
- `totalSessions` - Total number of sessions
- `status` - Plan lifecycle management

**Relations**:
- Coach - Plan creator
- Athlete - Plan recipient
- Sessions - Individual training sessions

**Why Separate from Sessions?**
- Plans are templates/blueprints
- Sessions are actual implementations
- Allows for plan reuse
- Enables plan modification without affecting completed sessions

### 5. TrainingSession Model

**Design**: Individual workout sessions within training plans.

**Rationale**:
- **Granular Tracking**: Track individual workout performance
- **Flexibility**: Sessions can exist outside plans (ad-hoc workouts)
- **Performance Metrics**: Rating, intensity, notes
- **Scheduling**: Scheduled, in-progress, completed states

**Key Fields**:
- `status` - SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED, MISSED
- `scheduledAt`, `startedAt`, `completedAt` - Timeline tracking
- `rating` - 1-5 scale for session quality
- `intensity` - 1-10 scale for effort level

**Relations**:
- Coach - Session supervisor
- Athlete - Session participant
- Plan - Optional parent training plan
- Exercises - Session exercises

**Why Rich Status Tracking?**
- Enables attendance tracking
- Supports reminder systems
- Facilitates analytics
- Allows for missed session handling

### 6. SessionExercise Model

**Design**: Exercises within training sessions with planned vs actual performance.

**Rationale**:
- **Performance Tracking**: Compare planned vs actual performance
- **Flexibility**: Support various exercise types (strength, cardio, etc.)
- **Progression**: Track improvements over time
- **Customization**: Exercises can be modified per session

**Key Fields**:
- **Planned Parameters**: sets, reps, weight, duration, distance, restTime
- **Actual Performance**: actualSets, actualReps, actualWeight, etc.
- `orderIndex` - Exercise sequence
- `exerciseTemplateId` - Optional link to template

**Why Planned vs Actual?**
- Enables performance analysis
- Tracks adherence to programs
- Supports progressive overload
- Provides feedback for coaches

**Why Decimal for Weight/Distance?**
- Precision for tracking
- Supports metric (kg, meters) and imperial (lbs, feet)
- Decimal(10, 2) provides sufficient precision

### 7. ExerciseTemplate Model

**Design**: Reusable exercise definitions with rich metadata.

**Rationale**:
- **Reusability**: Define once, use everywhere
- **Standardization**: Consistent exercise definitions across platform
- **Content Management**: Rich media support (videos, images)
- **Discovery**: Public templates for community sharing

**Key Fields**:
- `type` - Exercise category (STRENGTH, CARDIO, etc.)
- `muscleGroups` - Array of targeted muscles
- `equipment` - Required equipment
- `difficulty` - BEGINNER to EXPERT
- `instructions` - Step-by-step guidance
- `videoUrl`, `imageUrl` - Rich media
- `isPublic` - Community sharing

**Why Array Fields?**
- PostgreSQL native array support
- Flexible tagging
- Efficient querying
- No separate junction tables needed

**Why Difficulty Levels?**
- Progressive programming
- User skill matching
- Search and filtering
- Personalized recommendations

### 8. TrainingPlanTemplate Model

**Design**: Reusable training program templates.

**Rationale**:
- **Efficiency**: Coaches can create and reuse plans
- **Marketplace**: Public templates for community
- **Onboarding**: Quick start for new users
- **Customization**: Base plans that can be modified

**Key Fields**:
- `exercises` - JSON array of session configurations
- `goals` - Array of fitness goals
- `difficulty` - Plan difficulty level
- `category` - Plan category (Strength, Endurance, etc.)
- `isPublic` - Community sharing

**Why JSON for Exercises?**
- Flexible structure
- No rigid schema
- Easy modification
- Supports complex configurations

**Why Goals Array?**
- Multi-goal support
- User matching
- Search and discovery
- Analytics and insights

### 9. AIConversation Model

**Design**: AI-powered coaching conversations.

**Rationale**:
- **Personalized Coaching**: AI provides tailored advice
- **Context Awareness**: Conversations maintain context
- **History Tracking**: User can reference past conversations
- **Multi-turn Dialogs**: Complex conversations with multiple exchanges

**Key Fields**:
- `context` - Conversation topic/purpose
- `status` - ACTIVE, ARCHIVED, DELETED
- `title` - User-friendly conversation name

**Relations**:
- User - Conversation owner
- Messages - Individual messages

**Why Separate Messages?**
- Efficient querying
- Pagination support
- Message-level metadata
- Future features (editing, deletion)

### 10. AIMessage Model

**Design**: Individual messages within AI conversations.

**Rationale**:
- **Chat History**: Complete conversation history
- **Role Tracking**: USER, ASSISTANT, SYSTEM roles
- **Metadata**: Token usage, model information
- **Timestamping**: Message ordering

**Key Fields**:
- `role` - Message sender role
- `content` - Message text
- `metadata` - JSON for additional data

**Why Metadata JSON?**
- Flexible additional data
- Token tracking for cost analysis
- Model versioning
- Custom attributes

### 11. Notification Model

**Design**: User notifications with type-based categorization.

**Rationale**:
- **User Engagement**: Keep users informed
- **Actionable**: Notifications drive user actions
- **Type-Based**: Different notification types for different purposes
- **Read Tracking**: Track notification engagement

**Key Fields**:
- `type` - Notification category
- `title`, `message` - Notification content
- `read`, `readAt` - Read status tracking
- `expiresAt` - Time-sensitive notifications
- `data` - JSON for additional data

**Why Type Enum?**
- Type-safe notification handling
- Easy filtering
- UI customization per type
- Analytics by notification type

**Why Expiration?**
- Time-sensitive notifications (workout reminders)
- Automatic cleanup
- Reduced storage
- Better UX (no stale notifications)

### 12. Subscription Model

**Design**: Subscription management for users and organizations.

**Rationale**:
- **Monetization**: Tier-based pricing
- **Feature Access**: Control feature access by tier
- **Billing Management**: Track billing cycles and payments
- **Flexible Billing**: Monthly, quarterly, yearly cycles

**Key Fields**:
- `tier` - FREE, BASIC, PRO, ENTERPRISE
- `status` - ACTIVE, PAST_DUE, CANCELLED, EXPIRED, TRIALING
- `billingCycle` - MONTHLY, QUARTERLY, YEARLY
- `currentPeriodStart`, `currentPeriodEnd` - Billing period
- `cancelAt`, `canceledAt` - Cancellation tracking
- `paymentMethodId` - Payment method reference

**Why Separate User and Organization Subscriptions?**
- Different pricing models
- Different feature sets
- Independent billing cycles
- Flexible subscription options

**Why Status Tracking?**
- Graceful handling of payment failures
- Trial management
- Cancellation handling
- Analytics and reporting

### 13. AnalyticsEvent Model

**Design**: Event tracking for analytics and insights.

**Rationale**:
- **Product Analytics**: Track user behavior
- **Feature Usage**: Understand feature adoption
- **Performance Monitoring**: Track app performance
- **Business Intelligence**: Data-driven decisions

**Key Fields**:
- `eventType` - High-level event category
- `eventName` - Specific event name
- `properties` - JSON for event-specific data
- `platform` - WEB, MOBILE_IOS, MOBILE_ANDROID
- `sessionId` - Session grouping
- `appVersion` - Version tracking

**Why JSON for Properties?**
- Flexible event data
- No schema constraints
- Easy evolution
- Supports complex event structures

**Why Platform Tracking?**
- Cross-platform analytics
- Platform-specific insights
- Performance comparison
- Feature parity monitoring

**Why Session Tracking?**
- User journey analysis
- Session-based metrics
- Funnel analysis
- Retention tracking

## Indexing Strategy

### Composite Indexes

**Team**: `[organizationId, slug]` - Unique constraint
- Ensures team names are unique within organizations
- Efficient lookups by organization

**Why Composite Indexes?**
- Multi-column queries
- Unique constraints
- Efficient filtering
- Reduced index count

### Single Column Indexes

**Profile**: userId, role, status, organizationId, teamId
- Fast user lookup by Supabase ID
- Role-based queries
- Status filtering
- Organization/team filtering

**TrainingSession**: coachId, athleteId, planId, scheduledAt, status
- Coach's upcoming sessions
- Athlete's session history
- Plan-based queries
- Date range queries
- Status filtering

**Why These Indexes?**
- Based on expected query patterns
- Foreign key columns
- Frequently filtered columns
- Date/time columns for range queries

## Data Types

### Decimal vs Float

**Decision**: Use Decimal for financial and precise measurements.

**Rationale**:
- **Precision**: Exact decimal representation
- **Financial**: Money requires precision
- **Measurements**: Weight and distance need accuracy
- **PostgreSQL**: Native Decimal support

**Decimal(10, 2)**:
- 10 total digits
- 2 decimal places
- Sufficient for most use cases
- Standard for financial data

### JSON vs Separate Tables

**Decision**: Use JSON for flexible, schema-less data.

**Rationale**:
- **Flexibility**: No rigid schema
- **Performance**: No joins for simple queries
- **Evolution**: Easy to add fields
- **PostgreSQL**: Excellent JSON support

**Use Cases**:
- Exercise configurations
- Event properties
- Notification data
- AI message metadata

**When to Use Separate Tables**:
- Need to query JSON fields frequently
- Need foreign key relationships
- Need complex constraints
- Need to join with other tables

### DateTime vs Timestamp

**Decision**: Use DateTime with timezone awareness.

**Rationale**:
- **Timezone Support**: Global user base
- **PostgreSQL**: timestamptz type
- **Consistency**: All timestamps in UTC
- **Prisma**: DateTime maps to timestamptz

**Why UTC?**
- Consistent time zone
- No daylight saving issues
- Easy conversion to local time
- Standard practice

## Cascade Behavior

### onDelete: Cascade

**Used For**:
- TrainingSession → SessionExercise (delete session, delete exercises)
- AIConversation → AIMessage (delete conversation, delete messages)
- Notification → User (delete user, delete notifications)

**Rationale**:
- Orphaned data has no value
- Automatic cleanup
- Data integrity
- Simplifies application logic

### No Cascade

**Used For**:
- Organization → Profile (delete organization, keep profiles)
- Team → Profile (delete team, keep profiles)
- TrainingPlan → TrainingSession (delete plan, keep sessions)

**Rationale**:
- Historical data preservation
- User data ownership
- Audit trail
- Data recovery

## Enum Design

### Why Enums?

**Decision**: Use enums for type-safe, limited value sets.

**Rationale**:
- **Type Safety**: Compile-time checking
- **Documentation**: Self-documenting code
- **Performance**: Efficient storage
- **Consistency**: Enforced values

### Enum Categories

**User Roles**: ADMIN, COACH, ATHLETE
- Access control
- Feature permissions
- UI customization

**Status Types**: ACTIVE, INACTIVE, PENDING, COMPLETED, CANCELLED, ARCHIVED
- Lifecycle management
- State tracking
- Filtering

**Exercise Types**: STRENGTH, CARDIO, FLEXIBILITY, BALANCE, ENDURANCE, POWER, SPEED, AGILITY
- Exercise categorization
- Search and filtering
- Analytics

**Difficulty Levels**: BEGINNER, INTERMEDIATE, ADVANCED, EXPERT
- Skill progression
- User matching
- Plan creation

**Subscription Tiers**: FREE, BASIC, PRO, ENTERPRISE
- Feature access
- Pricing
- Analytics

## Performance Considerations

### Query Optimization

**N+1 Problem Prevention**:
- Use Prisma include/select for eager loading
- Batch queries where possible
- Consider data loader pattern for complex queries

**Pagination**:
- Use cursor-based pagination for large datasets
- Limit result sizes
- Implement pagination in API routes

### Connection Pooling

**Prisma Connection Pool**:
- Configured in Prisma client
- Automatic connection reuse
- Handles concurrent requests
- Reduces connection overhead

### Caching Strategy

**Application-Level Caching**:
- Cache frequently accessed data
- User profiles
- Exercise templates
- Training plans

**Database-Level Caching**:
- PostgreSQL query cache
- Materialized views for complex queries
- Index-based optimization

## Security Considerations

### Row-Level Security

**Future Enhancement**:
- Implement PostgreSQL RLS
- Organization-based data isolation
- Team-based access control
- User-specific data access

### Data Encryption

**Sensitive Data**:
- Consider encryption for payment data
- Encrypt at rest for PII
- Use TLS for data in transit
- Follow GDPR/CCPA compliance

### Audit Trail

**Tracking**:
- All models have createdAt/updatedAt
- Consider soft deletes instead of hard deletes
- Log critical operations
- Track data access

## Migration Strategy

### Prisma Migrations

**Benefits**:
- Version-controlled schema changes
- Rollback capability
- Team collaboration
- Production safety

**Best Practices**:
- Review migrations before applying
- Test in development first
- Use transactions for complex migrations
- Backup before major migrations

### Data Seeding

**Initial Data**:
- Exercise templates
- Training plan templates
- Default organizations
- Admin users

**Seed Script**:
- Located in packages/database/prisma/seed.ts
- Run with `pnpm --filter @motus/database seed`
- Idempotent operations
- Error handling

## Scalability Considerations

### Horizontal Scaling

**Database Sharding**:
- Consider sharding by organization
- Read replicas for analytics
- Connection pooling
- Load balancing

### Vertical Scaling**

**Resource Allocation**:
- Monitor database performance
- Optimize slow queries
- Index tuning
- Regular maintenance

### Data Archival

**Old Data**:
- Archive old analytics events
- Archive completed sessions after X years
- Archive old notifications
- Keep active data performant

## Future Enhancements

### Planned Additions

**Achievement System**:
- Achievement model
- User achievements
- Badge system
- Progress tracking

**Social Features**:
- Follow system
- Activity feed
- Leaderboards
- Challenges

**Integrations**:
- Wearable device data
- Health app sync
- Calendar integration
- Video platform

**Advanced Analytics**:
- Machine learning models
- Predictive analytics
- Personalized recommendations
- Performance prediction

## Conclusion

This PostgreSQL schema design provides a comprehensive, scalable, and maintainable foundation for the Motus fitness platform. The design follows Prisma best practices and PostgreSQL capabilities to ensure:

- **Type Safety**: Strong typing with TypeScript and Prisma
- **Performance**: Optimized indexes and query patterns
- **Scalability**: Multi-tenant architecture with organization support
- **Flexibility**: JSON fields for evolving requirements
- **Security**: Row-level security considerations
- **Maintainability**: Clear separation of concerns and relations

All decisions are documented to provide context for future modifications and to help team members understand the rationale behind the schema design.
