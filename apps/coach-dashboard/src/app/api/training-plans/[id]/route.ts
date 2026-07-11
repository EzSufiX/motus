import { NextRequest } from 'next/server';
import { prisma } from '@motus/database';
import { withAuth, withLogging, withRateLimit } from '@motus/api-middleware';
import { 
  successResponse, 
  errorResponse, 
  notFoundResponse,
  noContentResponse 
} from '@motus/api-middleware';

// GET /api/training-plans/[id] - Get a specific training plan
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

    const plan = await prisma.trainingPlan.findUnique({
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
        sessions: {
          orderBy: { scheduledAt: 'asc' },
        },
      },
    });

    if (!plan) {
      logger.complete(404, 'Training plan not found');
      return notFoundResponse('Training plan');
    }

    logger.complete(200);
    return successResponse(plan);
  } catch (error) {
    logger.complete(500, error instanceof Error ? error.message : 'Unknown error');
    return errorResponse('Failed to fetch training plan', 'FETCH_ERROR', 500);
  }
}

// PATCH /api/training-plans/[id] - Update a training plan
export async function PATCH(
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
    const rateLimitResult = await withRateLimit(request, { requests: 50, window: 60000 });
    if (rateLimitResult instanceof Response) {
      logger.complete(429);
      return rateLimitResult;
    }

    const body = (await request.json()) as any;

    // Check if plan exists
    const existingPlan = await prisma.trainingPlan.findUnique({
      where: { id: params.id },
    });

    if (!existingPlan) {
      logger.complete(404, 'Training plan not found');
      return notFoundResponse('Training plan');
    }

    // Check if user is coach or admin
    if (authResult.user.role !== 'admin' && existingPlan.coachId !== authResult.user.id) {
      logger.complete(403, 'User not authorized');
      return errorResponse('Not authorized to update this plan', 'FORBIDDEN', 403);
    }

    // Update training plan
    const plan = await prisma.trainingPlan.update({
      where: { id: params.id },
      data: {
        ...(body.name && { name: body.name }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.status && { status: body.status }),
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

    logger.complete(200);
    return successResponse(plan);
  } catch (error) {
    logger.complete(500, error instanceof Error ? error.message : 'Unknown error');
    return errorResponse('Failed to update training plan', 'UPDATE_ERROR', 500);
  }
}

// DELETE /api/training-plans/[id] - Delete a training plan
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

    // Check if plan exists
    const existingPlan = await prisma.trainingPlan.findUnique({
      where: { id: params.id },
    });

    if (!existingPlan) {
      logger.complete(404, 'Training plan not found');
      return notFoundResponse('Training plan');
    }

    // Check if user is coach or admin
    if (authResult.user.role !== 'admin' && existingPlan.coachId !== authResult.user.id) {
      logger.complete(403, 'User not authorized');
      return errorResponse('Not authorized to delete this plan', 'FORBIDDEN', 403);
    }

    // Delete training plan
    await prisma.trainingPlan.delete({
      where: { id: params.id },
    });

    logger.complete(204);
    return noContentResponse();
  } catch (error) {
    logger.complete(500, error instanceof Error ? error.message : 'Unknown error');
    return errorResponse('Failed to delete training plan', 'DELETE_ERROR', 500);
  }
}
