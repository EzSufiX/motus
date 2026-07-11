import { NextRequest } from 'next/server';
import { prisma } from '@motus/database';
import { withAuth, withLogging, withRateLimit } from '@motus/api-middleware';
import { 
  successResponse, 
  errorResponse, 
  paginatedResponse 
} from '@motus/api-middleware';

// GET /api/training-sessions - List training sessions
export async function GET(request: NextRequest) {
  const logger = withLogging(request);
  
  try {
    // Authentication
    const authResult = await withAuth(request);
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
    const planId = searchParams.get('planId');
    const status = searchParams.get('status');
    const fromDate = searchParams.get('fromDate');
    const toDate = searchParams.get('toDate');

    // Build where clause
    const where: any = {};
    if (coachId) where.coachId = coachId;
    if (athleteId) where.athleteId = athleteId;
    if (planId) where.planId = planId;
    if (status) where.status = status;
    if (fromDate || toDate) {
      where.scheduledAt = {};
      if (fromDate) where.scheduledAt.gte = new Date(fromDate);
      if (toDate) where.scheduledAt.lte = new Date(toDate);
    }

    // Get training sessions
    const [sessions, total] = await Promise.all([
      prisma.trainingSession.findMany({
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
          plan: {
            select: {
              id: true,
              name: true,
            },
          },
          exercises: {
            orderBy: { orderIndex: 'asc' },
          },
        },
        orderBy: { scheduledAt: 'desc' },
      }),
      prisma.trainingSession.count({ where }),
    ]);

    logger.complete(200);
    return paginatedResponse(sessions, page, limit, total);
  } catch (error) {
    logger.complete(500, error instanceof Error ? error.message : 'Unknown error');
    return errorResponse('Failed to fetch training sessions', 'FETCH_ERROR', 500);
  }
}

// POST /api/training-sessions - Create a new training session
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
    if (!body.name || !body.duration || !body.athleteId || !body.scheduledAt) {
      logger.complete(400, 'Missing required fields');
      return errorResponse('Missing required fields', 'VALIDATION_ERROR', 400);
    }

    // Create training session
    const session = await prisma.trainingSession.create({
      data: {
        name: body.name,
        description: body.description,
        duration: body.duration,
        coachId: authResult.user.id,
        athleteId: body.athleteId,
        planId: body.planId,
        scheduledAt: new Date(body.scheduledAt),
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
        plan: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    logger.complete(201);
    return successResponse(session, undefined, 201);
  } catch (error) {
    logger.complete(500, error instanceof Error ? error.message : 'Unknown error');
    return errorResponse('Failed to create training session', 'CREATE_ERROR', 500);
  }
}
