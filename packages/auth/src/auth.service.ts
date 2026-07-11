import { supabase } from './supabase';
import type { AuthUser, AuthSession, LoginCredentials, RegisterCredentials, AuthError } from './auth.types';
import { prisma, Profile } from '@motus/database';

export class AuthService {
  /**
   * Sign in with email and password
   */
  async signIn(credentials: LoginCredentials): Promise<AuthSession> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: credentials.email,
      password: credentials.password,
    });

    if (error) {
      throw this.handleError(error);
    }

    // Fetch user profile from our database
    const profile = await this.getProfile(data.user.id);
    if (!profile) {
      throw new Error('User profile not found');
    }

    return this.buildSession(data.user, profile, data.session.access_token);
  }

  /**
   * Sign up with email and password
   */
  async signUp(credentials: RegisterCredentials): Promise<AuthSession> {
    const { data, error } = await supabase.auth.signUp({
      email: credentials.email,
      password: credentials.password,
    });

    if (error) {
      throw this.handleError(error);
    }

    if (!data.user) {
      throw new Error('User registration failed');
    }

    // Create profile in our database
    const profile = await this.createProfile(data.user.id, credentials);

    return this.buildSession(data.user, profile, data.session?.access_token || '');
  }

  /**
   * Sign out current user
   */
  async signOut(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get current session
   */
  async getSession(): Promise<AuthSession | null> {
    const { data: { session }, error } = await supabase.auth.getSession();

    if (error || !session) {
      return null;
    }

    const profile = await this.getProfile(session.user.id);
    if (!profile) {
      return null;
    }

    return this.buildSession(session.user, profile, session.access_token);
  }

  /**
   * Refresh session
   */
  async refreshSession(): Promise<AuthSession | null> {
    const { data: { session }, error } = await supabase.auth.refreshSession();

    if (error || !session) {
      return null;
    }

    const profile = await this.getProfile(session.user.id);
    if (!profile) {
      return null;
    }

    return this.buildSession(session.user, profile, session.access_token);
  }

  /**
   * Reset password
   */
  async resetPassword(email: string): Promise<void> {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password`,
    });

    if (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Update password
   */
  async updatePassword(newPassword: string): Promise<void> {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get user profile from database
   */
  private async getProfile(userId: string): Promise<Profile | null> {
    try {
      return await prisma.profile.findUnique({
        where: { userId },
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      return null;
    }
  }

  /**
   * Create user profile in database
   */
  private async createProfile(
    userId: string,
    credentials: RegisterCredentials
  ): Promise<Profile> {
    return await prisma.profile.create({
      data: {
        userId,
        email: credentials.email,
        firstName: credentials.firstName,
        lastName: credentials.lastName,
        role: credentials.role.toUpperCase() as any,
      },
    });
  }

  /**
   * Build auth session from Supabase user and profile
   */
  private buildSession(
    supabaseUser: any,
    profile: Profile,
    accessToken: string
  ): AuthSession {
    return {
      user: {
        id: profile.id,
        email: profile.email,
        firstName: profile.firstName || undefined,
        lastName: profile.lastName || undefined,
        role: profile.role.toLowerCase() as any,
        avatarUrl: profile.avatarUrl || undefined,
      },
      accessToken,
      expiresAt: Date.now() + 3600 * 1000, // 1 hour from now
    };
  }

  /**
   * Handle Supabase errors
   */
  private handleError(error: any): AuthError {
    return {
      message: error.message || 'An authentication error occurred',
      code: error.status,
    };
  }
}

export const authService = new AuthService();
