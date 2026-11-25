import { createClient } from '@supabase/supabase-js';
import type { NextRequest } from 'next/server';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '';
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';

export interface AuthConfig {
  publicRoutes: string[];
  authRoutes: string[];
  defaultRedirect: string;
  loginPath: string;
}

export const defaultAuthConfig: AuthConfig = {
  publicRoutes: ['/auth/login', '/auth/register', '/auth/forgot-password', '/auth/reset-password'],
  authRoutes: ['/auth/login', '/auth/register'],
  defaultRedirect: '/',
  loginPath: '/auth/login',
};

export function getTokenFromRequest(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  const accessToken = request.cookies.get('sb-access-token')?.value;
  if (accessToken) {
    return accessToken;
  }

  const supabaseAuthCookie = request.cookies.get('sb-auth-token')?.value;
  if (supabaseAuthCookie) {
    try {
      const parsed = JSON.parse(supabaseAuthCookie);
      return parsed.access_token || null;
    } catch {
      return null;
    }
  }

  return null;
}

export async function verifySession(accessToken: string): Promise<boolean> {
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Missing Supabase environment variables');
    return false;
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });

  const { data, error } = await supabase.auth.getUser(accessToken);
  return !error && !!data.user;
}

export function isPublicRoute(pathname: string, config: AuthConfig = defaultAuthConfig): boolean {
  return config.publicRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

export function isAuthRoute(pathname: string, config: AuthConfig = defaultAuthConfig): boolean {
  return config.authRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}
