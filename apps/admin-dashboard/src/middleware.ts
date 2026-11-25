import { createAuthMiddleware } from '@motus/auth';

export const middleware = createAuthMiddleware({
  config: {
    publicRoutes: [
      '/auth/login',
      '/auth/register',
      '/auth/forgot-password',
      '/auth/reset-password',
    ],
    authRoutes: ['/auth/login', '/auth/register'],
    defaultRedirect: '/',
    loginPath: '/auth/login',
  },
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
