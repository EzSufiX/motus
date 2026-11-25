import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  getTokenFromRequest,
  verifySession,
  isPublicRoute,
  isAuthRoute,
  defaultAuthConfig,
  type AuthConfig,
} from './supabase-server';

export interface CreateAuthMiddlewareOptions {
  config?: Partial<AuthConfig>;
}

export function createAuthMiddleware(options: CreateAuthMiddlewareOptions = {}) {
  const config: AuthConfig = {
    ...defaultAuthConfig,
    ...options.config,
  };

  return async function authMiddleware(request: NextRequest): Promise<NextResponse> {
    const { pathname } = request.nextUrl;

    if (pathname.startsWith('/_next') || pathname.startsWith('/api') || pathname.includes('.')) {
      return NextResponse.next();
    }

    const token = getTokenFromRequest(request);
    const isAuthenticated = token ? await verifySession(token) : false;

    if (isAuthRoute(pathname, config) && isAuthenticated) {
      const redirectUrl = new URL(config.defaultRedirect, request.url);
      return NextResponse.redirect(redirectUrl);
    }

    if (!isPublicRoute(pathname, config) && !isAuthenticated) {
      const loginUrl = new URL(config.loginPath, request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  };
}
