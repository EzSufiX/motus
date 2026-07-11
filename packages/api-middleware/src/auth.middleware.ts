import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@motus/auth';
import type { AuthUser } from '@motus/auth';

export interface AuthenticatedRequest extends NextRequest {
  user?: AuthUser;
}

export async function withAuth(
  request: NextRequest,
  requiredRoles?: string[]
): Promise<{ user: AuthUser } | NextResponse> {
  try {
    const session = await authService.getSession();
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    // Check role requirements
    if (requiredRoles && !requiredRoles.includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Forbidden', code: 'FORBIDDEN' },
        { status: 403 }
      );
    }

    return { user: session.user };
  } catch (error) {
    return NextResponse.json(
      { error: 'Authentication failed', code: 'AUTH_ERROR' },
      { status: 401 }
    );
  }
}

export function requireAuth(requiredRoles?: string[]) {
  return async (request: NextRequest) => {
    const result = await withAuth(request, requiredRoles);
    
    if (result instanceof NextResponse) {
      return result;
    }
    
    // Attach user to request headers for downstream handlers
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user-id', result.user.id);
    requestHeaders.set('x-user-role', result.user.role);
    
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  };
}
