import { z } from 'zod';

// Common validation schemas
export const uuidSchema = z.string().uuid();
export const emailSchema = z.string().email();
export const paginationSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

// Profile validation schemas
export const createProfileSchema = z.object({
  email: emailSchema,
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  role: z.enum(['ADMIN', 'COACH', 'ATHLETE']),
  phoneNumber: z.string().optional(),
  dateOfBirth: z.string().datetime().optional(),
  organizationId: uuidSchema.optional(),
  teamId: uuidSchema.optional(),
});

export const updateProfileSchema = z.object({
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  avatarUrl: z.string().url().optional(),
  phoneNumber: z.string().optional(),
  dateOfBirth: z.string().datetime().optional(),
  organizationId: uuidSchema.optional(),
  teamId: uuidSchema.optional(),
});

// Organization validation schemas
export const createOrganizationSchema = z.object({
  name: z.string().min(1).max(255),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  description: z.string().optional(),
  logoUrl: z.string().url().optional(),
  websiteUrl: z.string().url().optional(),
});

export const updateOrganizationSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
  logoUrl: z.string().url().optional(),
  websiteUrl: z.string().url().optional(),
  subscriptionTier: z.enum(['FREE', 'BASIC', 'PRO', 'ENTERPRISE']).optional(),
});

// Team validation schemas
export const createTeamSchema = z.object({
  name: z.string().min(1).max(255),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  description: z.string().optional(),
  logoUrl: z.string().url().optional(),
  organizationId: uuidSchema,
});

export const updateTeamSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
  logoUrl: z.string().url().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'PENDING', 'COMPLETED', 'CANCELLED', 'ARCHIVED']).optional(),
});

// Training Plan validation schemas
export const createTrainingPlanSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  duration: z.number().min(1).max(52), // weeks
  sessionsPerWeek: z.number().min(1).max(7),
  totalSessions: z.number().min(1),
  athleteId: uuidSchema,
});

export const updateTrainingPlanSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'PENDING', 'COMPLETED', 'CANCELLED', 'ARCHIVED']).optional(),
});

// Training Session validation schemas
export const createTrainingSessionSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  duration: z.number().min(1).max(480), // minutes
  athleteId: uuidSchema,
  planId: uuidSchema.optional(),
  scheduledAt: z.string().datetime(),
});

export const updateTrainingSessionSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
  status: z.enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'MISSED']).optional(),
  startedAt: z.string().datetime().optional(),
  completedAt: z.string().datetime().optional(),
  notes: z.string().optional(),
  rating: z.number().min(1).max(5).optional(),
  intensity: z.number().min(1).max(10).optional(),
});

// Exercise validation schemas
export const createExerciseTemplateSchema = z.object({
  name: z.string().min(1).max(255),
  type: z.enum(['STRENGTH', 'CARDIO', 'FLEXIBILITY', 'BALANCE', 'ENDURANCE', 'POWER', 'SPEED', 'AGILITY']),
  description: z.string().optional(),
  instructions: z.string().optional(),
  videoUrl: z.string().url().optional(),
  imageUrl: z.string().url().optional(),
  muscleGroups: z.array(z.string()),
  equipment: z.array(z.string()),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']),
  defaultSets: z.number().min(1),
  defaultReps: z.number().min(1).optional(),
  defaultWeight: z.number().min(0).optional(),
  defaultDuration: z.number().min(0).optional(),
  defaultRestTime: z.number().min(0),
  isPublic: z.boolean().optional(),
});

export const updateExerciseTemplateSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
  instructions: z.string().optional(),
  videoUrl: z.string().url().optional(),
  imageUrl: z.string().url().optional(),
  muscleGroups: z.array(z.string()).optional(),
  equipment: z.array(z.string()).optional(),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']).optional(),
  defaultSets: z.number().min(1).optional(),
  defaultReps: z.number().min(1).optional(),
  defaultWeight: z.number().min(0).optional(),
  defaultDuration: z.number().min(0).optional(),
  defaultRestTime: z.number().min(0).optional(),
  isPublic: z.boolean().optional(),
});

// Session Exercise validation schemas
export const createSessionExerciseSchema = z.object({
  sessionId: uuidSchema,
  exerciseTemplateId: uuidSchema.optional(),
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  sets: z.number().min(1),
  reps: z.number().min(1).optional(),
  weight: z.number().min(0).optional(),
  duration: z.number().min(0).optional(),
  distance: z.number().min(0).optional(),
  restTime: z.number().min(0),
  orderIndex: z.number().min(0),
});

export const updateSessionExerciseSchema = z.object({
  actualSets: z.number().min(1).optional(),
  actualReps: z.number().min(1).optional(),
  actualWeight: z.number().min(0).optional(),
  actualDuration: z.number().min(0).optional(),
  actualDistance: z.number().min(0).optional(),
  notes: z.string().optional(),
});
