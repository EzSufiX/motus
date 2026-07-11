import { NextRequest } from 'next/server';
import { prisma } from '@motus/database';
import { withAuth, withLogging, withRateLimit } from '@motus/api-middleware';
import { 
  successResponse, 
  errorResponse, 
  paginatedResponse,
  notFoundResponse 
} from '@motus/api-middleware';

// GET /api/profiles - List all profiles (admin only)
export async function GET(request: NextRequest) {
  const logger = withLogging(request);
  
  try {
    // Authentication
    const authResult = await withAuth(request, ['admin']);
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
    const role = searchParams.get('role');
    const status = searchParams.get('status');

    // Build where clause
    const where: any = {};
    if (role) where.role = role;
    if (status) where.status = status;

    // Get profiles
    const [profiles, total] = await Promise.all([
      prisma.profile.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          organization: true,
          team: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.profile.count({ where }),
    ]);

    logger.complete(200);
    return paginatedResponse(profiles, page, limit, total);
  } catch (error) {
    logger.complete(500, error instanceof Error ? error.message : 'Unknown error');
    return errorResponse('Failed to fetch profiles', 'FETCH_ERROR', 500);
  }
}

// POST /api/profiles - Create a new profile (admin only)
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
    if (!body.email || !body.firstName || !body.lastName || !body.role) {
      logger.complete(400, 'Missing required fields');
      return errorResponse('Missing required fields', 'VALIDATION_ERROR', 400);
    }

    // Create profile
    const profile = await prisma.profile.create({
      data: {
        email: body.email,
        firstName: body.firstName,
        lastName: body.lastName,
        role: body.role,
        phoneNumber: body.phoneNumber,
        dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null,
        organizationId: body.organizationId,
        teamId: body.teamId,
      },
      include: {
        organization: true,
        team: true,
      },
    });

    logger.complete(201);
    return successResponse(profile, undefined, 201);
  } catch (error) {
    logger.complete(500, error instanceof Error ? error.message : 'Unknown error');
    return errorResponse('Failed to create profile', 'CREATE_ERROR', 500);
  }
}
