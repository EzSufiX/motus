import { NextRequest } from 'next/server';
import { prisma } from '@motus/database';
import { withAuth, withLogging, withRateLimit } from '@motus/api-middleware';
import { 
  successResponse, 
  errorResponse, 
  notFoundResponse,
  noContentResponse 
} from '@motus/api-middleware';

// GET /api/organizations/[id] - Get a specific organization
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

    const organization = await prisma.organization.findUnique({
      where: { id: params.id },
      include: {
        profiles: {
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
        teams: {
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
        subscription: true,
      },
    });

    if (!organization) {
      logger.complete(404, 'Organization not found');
      return notFoundResponse('Organization');
    }

    logger.complete(200);
    return successResponse(organization);
  } catch (error) {
    logger.complete(500, error instanceof Error ? error.message : 'Unknown error');
    return errorResponse('Failed to fetch organization', 'FETCH_ERROR', 500);
  }
}

// PATCH /api/organizations/[id] - Update an organization
export async function PATCH(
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
    const rateLimitResult = await withRateLimit(request, { requests: 50, window: 60000 });
    if (rateLimitResult instanceof Response) {
      logger.complete(429);
      return rateLimitResult;
    }

    const body = (await request.json()) as any;

    // Check if organization exists
    const existingOrg = await prisma.organization.findUnique({
      where: { id: params.id },
    });

    if (!existingOrg) {
      logger.complete(404, 'Organization not found');
      return notFoundResponse('Organization');
    }

    // Update organization
    const organization = await prisma.organization.update({
      where: { id: params.id },
      data: {
        ...(body.name && { name: body.name }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.logoUrl !== undefined && { logoUrl: body.logoUrl }),
        ...(body.websiteUrl !== undefined && { websiteUrl: body.websiteUrl }),
        ...(body.subscriptionTier && { subscriptionTier: body.subscriptionTier }),
        ...(body.status && { status: body.status }),
      },
    });

    logger.complete(200);
    return successResponse(organization);
  } catch (error) {
    logger.complete(500, error instanceof Error ? error.message : 'Unknown error');
    return errorResponse('Failed to update organization', 'UPDATE_ERROR', 500);
  }
}

// DELETE /api/organizations/[id] - Delete an organization (admin only)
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

    // Check if organization exists
    const existingOrg = await prisma.organization.findUnique({
      where: { id: params.id },
    });

    if (!existingOrg) {
      logger.complete(404, 'Organization not found');
      return notFoundResponse('Organization');
    }

    // Delete organization
    await prisma.organization.delete({
      where: { id: params.id },
    });

    logger.complete(204);
    return noContentResponse();
  } catch (error) {
    logger.complete(500, error instanceof Error ? error.message : 'Unknown error');
    return errorResponse('Failed to delete organization', 'DELETE_ERROR', 500);
  }
}
