import { NextRequest } from 'next/server';
import { prisma } from '@motus/database';
import { withAuth, withLogging, withRateLimit } from '@motus/api-middleware';
import { 
  successResponse, 
  errorResponse, 
  paginatedResponse 
} from '@motus/api-middleware';

// GET /api/training-plans - List training plans
export async function GET(request: NextRequest) {
  const logger = withLogging(request);
  
  try {
    // Authentication
    const authResult = await withAuth(request, ['admin', 'coach']);
    if (authResult instanceof Response) {
      logger.complete(401);
      return authResult;
    }

    // Rate limiting
    const rateLimitResult = await withRateLimit(request, { requests: 100, window: 60000 });
    if (rateLimitResult instanceof Response) {
      logger.complete(429);
      return rateLimitResult;
    }

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const coachId = searchParams.get('coachId');
    const athleteId = searchParams.get('athleteId');
    const status = searchParams.get('status');

    // Build where clause
    const where: any = {};
    if (coachId) where.coachId = coachId;
    if (athleteId) where.athleteId = athleteId;
    if (status) where.status = status;

    // Get training plans
    const [plans, total] = await Promise.all([
      prisma.trainingPlan.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          coach: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          athlete: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          _count: {
            select: { sessions: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.trainingPlan.count({ where }),
    ]);

    logger.complete(200);
    return paginatedResponse(plans, page, limit, total);
  } catch (error) {
    logger.complete(500, error instanceof Error ? error.message : 'Unknown error');
    return errorResponse('Failed to fetch training plans', 'FETCH_ERROR', 500);
  }
}

// POST /api/training-plans - Create a new training plan
export async function POST(request: NextRequest) {
  const logger = withLogging(request);
  
  try {
    // Authentication
    const authResult = await withAuth(request, ['admin', 'coach']);
    if (authResult instanceof Response) {
      logger.complete(401);
      return authResult;
    }

    // Rate limiting
    const rateLimitResult = await withRateLimit(request, { requests: 20, window: 60000 });
    if (rateLimitResult instanceof Response) {
      logger.complete(429);
      return rateLimitResult;
    }

    const body = (await request.json()) as any;
    
    // Validate input
    if (!body.name || !body.duration || !body.sessionsPerWeek || !body.totalSessions || !body.athleteId) {
      logger.complete(400, 'Missing required fields');
      return errorResponse('Missing required fields', 'VALIDATION_ERROR', 400);
    }

    // Create training plan
    const plan = await prisma.trainingPlan.create({
      data: {
        name: body.name,
        description: body.description,
        duration: body.duration,
        sessionsPerWeek: body.sessionsPerWeek,
        totalSessions: body.totalSessions,
        coachId: authResult.user.id,
        athleteId: body.athleteId,
      },
      include: {
        coach: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        athlete: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    logger.complete(201);
    return successResponse(plan, undefined, 201);
  } catch (error) {
    logger.complete(500, error instanceof Error ? error.message : 'Unknown error');
    return errorResponse('Failed to create training plan', 'CREATE_ERROR', 500);
  }
}
