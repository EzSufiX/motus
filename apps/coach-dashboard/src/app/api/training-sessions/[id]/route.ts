import { NextRequest } from 'next/server';
import { prisma } from '@motus/database';
import { withAuth, withLogging, withRateLimit } from '@motus/api-middleware';
import { 
  successResponse, 
  errorResponse, 
  notFoundResponse,
  noContentResponse 
} from '@motus/api-middleware';

// GET /api/training-sessions/[id] - Get a specific training session
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const session = await prisma.trainingSession.findUnique({
      where: { id: params.id },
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
          include: {
            exerciseTemplate: true,
          },
        },
      },
    });

    if (!session) {
      logger.complete(404, 'Training session not found');
      return notFoundResponse('Training session');
    }

    logger.complete(200);
    return successResponse(session);
  } catch (error) {
    logger.complete(500, error instanceof Error ? error.message : 'Unknown error');
    return errorResponse('Failed to fetch training session', 'FETCH_ERROR', 500);
  }
}

// PATCH /api/training-sessions/[id] - Update a training session
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const logger = withLogging(request);
  
  try {
    // Authentication
    const authResult = await withAuth(request, ['admin', 'coach', 'athlete']);
    if (authResult instanceof Response) {
      logger.complete(401);
      return authResult;
    }

    // Rate limiting
    const rateLimitResult = await withRateLimit(request, { requests: 50, window: 60000 });
    if (rateLimitResult instanceof Response) {
      logger.complete(429);
      return rateLimitResult;
    }

    const body = (await request.json()) as any;

    // Check if session exists
    const existingSession = await prisma.trainingSession.findUnique({
      where: { id: params.id },
    });

    if (!existingSession) {
      logger.complete(404, 'Training session not found');
      return notFoundResponse('Training session');
    }

    // Check authorization
    if (authResult.user.role !== 'admin' && 
        existingSession.coachId !== authResult.user.id && 
        existingSession.athleteId !== authResult.user.id) {
      logger.complete(403, 'User not authorized');
      return errorResponse('Not authorized to update this session', 'FORBIDDEN', 403);
    }

    // Update training session
    const session = await prisma.trainingSession.update({
      where: { id: params.id },
      data: {
        ...(body.name && { name: body.name }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.status && { status: body.status }),
        ...(body.startedAt && { startedAt: new Date(body.startedAt) }),
        ...(body.completedAt && { completedAt: new Date(body.completedAt) }),
        ...(body.notes !== undefined && { notes: body.notes }),
        ...(body.rating !== undefined && { rating: body.rating }),
        ...(body.intensity !== undefined && { intensity: body.intensity }),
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

    logger.complete(200);
    return successResponse(session);
  } catch (error) {
    logger.complete(500, error instanceof Error ? error.message : 'Unknown error');
    return errorResponse('Failed to update training session', 'UPDATE_ERROR', 500);
  }
}

// DELETE /api/training-sessions/[id] - Delete a training session
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Check if session exists
    const existingSession = await prisma.trainingSession.findUnique({
      where: { id: params.id },
    });

    if (!existingSession) {
      logger.complete(404, 'Training session not found');
      return notFoundResponse('Training session');
    }

    // Check authorization
    if (authResult.user.role !== 'admin' && existingSession.coachId !== authResult.user.id) {
      logger.complete(403, 'User not authorized');
      return errorResponse('Not authorized to delete this session', 'FORBIDDEN', 403);
    }

    // Delete training session
    await prisma.trainingSession.delete({
      where: { id: params.id },
    });

    logger.complete(204);
    return noContentResponse();
  } catch (error) {
    logger.complete(500, error instanceof Error ? error.message : 'Unknown error');
    return errorResponse('Failed to delete training session', 'DELETE_ERROR', 500);
  }
}
