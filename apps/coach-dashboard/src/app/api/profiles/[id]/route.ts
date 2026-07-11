import { NextRequest } from 'next/server';
import { prisma } from '@motus/database';
import { withAuth, withLogging, withRateLimit } from '@motus/api-middleware';
import { 
  successResponse, 
  errorResponse, 
  notFoundResponse,
  noContentResponse 
} from '@motus/api-middleware';

// GET /api/profiles/[id] - Get a specific profile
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

    const profile = await prisma.profile.findUnique({
      where: { id: params.id },
      include: {
        organization: true,
        team: true,
        subscription: true,
      },
    });

    if (!profile) {
      logger.complete(404, 'Profile not found');
      return notFoundResponse('Profile');
    }

    logger.complete(200);
    return successResponse(profile);
  } catch (error) {
    logger.complete(500, error instanceof Error ? error.message : 'Unknown error');
    return errorResponse('Failed to fetch profile', 'FETCH_ERROR', 500);
  }
}

// PATCH /api/profiles/[id] - Update a profile
export async function PATCH(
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
    const rateLimitResult = await withRateLimit(request, { requests: 50, window: 60000 });
    if (rateLimitResult instanceof Response) {
      logger.complete(429);
      return rateLimitResult;
    }

    const body = (await request.json()) as any;

    // Check if profile exists
    const existingProfile = await prisma.profile.findUnique({
      where: { id: params.id },
    });

    if (!existingProfile) {
      logger.complete(404, 'Profile not found');
      return notFoundResponse('Profile');
    }

    // Update profile
    const profile = await prisma.profile.update({
      where: { id: params.id },
      data: {
        ...(body.firstName && { firstName: body.firstName }),
        ...(body.lastName && { lastName: body.lastName }),
        ...(body.avatarUrl && { avatarUrl: body.avatarUrl }),
        ...(body.phoneNumber !== undefined && { phoneNumber: body.phoneNumber }),
        ...(body.dateOfBirth && { dateOfBirth: new Date(body.dateOfBirth) }),
        ...(body.organizationId !== undefined && { organizationId: body.organizationId }),
        ...(body.teamId !== undefined && { teamId: body.teamId }),
      },
      include: {
        organization: true,
        team: true,
      },
    });

    logger.complete(200);
    return successResponse(profile);
  } catch (error) {
    logger.complete(500, error instanceof Error ? error.message : 'Unknown error');
    return errorResponse('Failed to update profile', 'UPDATE_ERROR', 500);
  }
}

// DELETE /api/profiles/[id] - Delete a profile (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const logger = withLogging(request);
  
  try {
    // Authentication
    const authResult = await withAuth(request, ['admin']);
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

    // Check if profile exists
    const existingProfile = await prisma.profile.findUnique({
      where: { id: params.id },
    });

    if (!existingProfile) {
      logger.complete(404, 'Profile not found');
      return notFoundResponse('Profile');
    }

    // Delete profile
    await prisma.profile.delete({
      where: { id: params.id },
    });

    logger.complete(204);
    return noContentResponse();
  } catch (error) {
    logger.complete(500, error instanceof Error ? error.message : 'Unknown error');
    return errorResponse('Failed to delete profile', 'DELETE_ERROR', 500);
  }
}
