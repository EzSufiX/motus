'use client';

import React, { useEffect } from 'react';
import { useAuthContext } from './AuthProvider';

interface ProtectedRouteProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  redirectTo?: string;
}

export function ProtectedRoute({
  children,
  fallback,
  redirectTo = '/auth/login',
}: ProtectedRouteProps): React.ReactElement | null {
  const { isAuthenticated, loading } = useAuthContext();

  useEffect(() => {
    if (!loading && !isAuthenticated && typeof window !== 'undefined') {
      const currentPath = window.location.pathname;
      const loginUrl = `${redirectTo}?redirect=${encodeURIComponent(currentPath)}`;
      window.location.href = loginUrl;
    }
  }, [loading, isAuthenticated, redirectTo]);

  if (loading) {
    return fallback ? <>{fallback}</> : null;
  }

  if (!isAuthenticated) {
    return fallback ? <>{fallback}</> : null;
  }

  return <>{children}</>;
}

interface PublicOnlyRouteProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  redirectTo?: string;
}

export function PublicOnlyRoute({
  children,
  fallback,
  redirectTo = '/',
}: PublicOnlyRouteProps): React.ReactElement | null {
  const { isAuthenticated, loading } = useAuthContext();

  useEffect(() => {
    if (!loading && isAuthenticated && typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get('redirect') || redirectTo;
      window.location.href = redirect;
    }
  }, [loading, isAuthenticated, redirectTo]);

  if (loading) {
    return fallback ? <>{fallback}</> : null;
  }

  if (isAuthenticated) {
    return fallback ? <>{fallback}</> : null;
  }

  return <>{children}</>;
}
