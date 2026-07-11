import { NextRequest } from 'next/server';
import { prisma } from '@motus/database';
import { withAuth, withLogging, withRateLimit } from '@motus/api-middleware';
import { 
  successResponse, 
  errorResponse, 
  paginatedResponse 
} from '@motus/api-middleware';

// GET /api/organizations - List all organizations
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
    const status = searchParams.get('status');
    const tier = searchParams.get('tier');

    // Build where clause
    const where: any = {};
    if (status) where.status = status;
    if (tier) where.subscriptionTier = tier;

    // Get organizations
    const [organizations, total] = await Promise.all([
      prisma.organization.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          _count: {
            select: { profiles: true, teams: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.organization.count({ where }),
    ]);

    logger.complete(200);
    return paginatedResponse(organizations, page, limit, total);
  } catch (error) {
    logger.complete(500, error instanceof Error ? error.message : 'Unknown error');
    return errorResponse('Failed to fetch organizations', 'FETCH_ERROR', 500);
  }
}

// POST /api/organizations - Create a new organization (admin only)
export async function POST(request: NextRequest) {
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

    const body = (await request.json()) as any;
    
    // Validate input
    if (!body.name || !body.slug) {
      logger.complete(400, 'Missing required fields');
      return errorResponse('Missing required fields', 'VALIDATION_ERROR', 400);
    }

    // Check if slug already exists
    const existingOrg = await prisma.organization.findUnique({
      where: { slug: body.slug },
    });

    if (existingOrg) {
      logger.complete(409, 'Slug already exists');
      return errorResponse('Organization with this slug already exists', 'SLUG_EXISTS', 409);
    }

    // Create organization
    const organization = await prisma.organization.create({
      data: {
        name: body.name,
        slug: body.slug,
        description: body.description,
        logoUrl: body.logoUrl,
        websiteUrl: body.websiteUrl,
        subscriptionTier: body.subscriptionTier || 'FREE',
      },
    });

    logger.complete(201);
    return successResponse(organization, undefined, 201);
  } catch (error) {
    logger.complete(500, error instanceof Error ? error.message : 'Unknown error');
    return errorResponse('Failed to create organization', 'CREATE_ERROR', 500);
  }
}
