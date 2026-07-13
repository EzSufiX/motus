import { supabase } from './supabase';
import type { AuthSession, LoginCredentials, RegisterCredentials } from './auth.types';
import { AuthServiceError } from './auth.types';
import { prisma, Profile, UserRole as PrismaUserRole } from '@motus/database';
import type { UserRole as AppUserRole } from '@motus/types';
import { validateEmail, validatePassword } from '@motus/utils';
import type { User as SupabaseUser, AuthError as SupabaseAuthError } from '@supabase/supabase-js';

const appRoleToPrismaRole: Record<AppUserRole, PrismaUserRole> = {
  admin: PrismaUserRole.ADMIN,
  coach: PrismaUserRole.COACH,
  athlete: PrismaUserRole.ATHLETE,
};

const prismaRoleToAppRole: Record<PrismaUserRole, AppUserRole> = {
  [PrismaUserRole.ADMIN]: 'admin',
  [PrismaUserRole.COACH]: 'coach',
  [PrismaUserRole.ATHLETE]: 'athlete',
};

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
      throw new AuthServiceError('User profile not found');
    }

    return this.buildSession(data.user, profile, data.session.access_token);
  }

  /**
   * Sign up with email and password
   */
  async signUp(credentials: RegisterCredentials): Promise<AuthSession> {
    this.validateRegisterCredentials(credentials);

    const { data, error } = await supabase.auth.signUp({
      email: credentials.email,
      password: credentials.password,
    });

    if (error) {
      throw this.handleSignUpError(error);
    }

    if (!data.user) {
      throw new AuthServiceError('User registration failed', 'REGISTRATION_FAILED');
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
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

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
    const {
      data: { session },
      error,
    } = await supabase.auth.refreshSession();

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
  private async createProfile(userId: string, credentials: RegisterCredentials): Promise<Profile> {
    try {
      return await prisma.profile.create({
        data: {
          userId,
          email: credentials.email,
          firstName: credentials.firstName,
          lastName: credentials.lastName,
          role: appRoleToPrismaRole[credentials.role],
        },
      });
    } catch (error) {
      console.error('Error creating profile:', error);
      throw new AuthServiceError('Failed to create user profile', 'PROFILE_CREATE_FAILED');
    }
  }

  /**
   * Build auth session from Supabase user and profile
   */
  private buildSession(
    supabaseUser: SupabaseUser,
    profile: Profile,
    accessToken: string
  ): AuthSession {
    return {
      user: {
        id: profile.id,
        email: profile.email,
        firstName: profile.firstName || undefined,
        lastName: profile.lastName || undefined,
        role: prismaRoleToAppRole[profile.role],
        avatarUrl: profile.avatarUrl || undefined,
      },
      accessToken,
      expiresAt: Date.now() + 3600 * 1000, // 1 hour from now
    };
  }

  /**
   * Validate registration credentials
   */
  private validateRegisterCredentials(credentials: RegisterCredentials): void {
    const { email, password, firstName, lastName, role } = credentials;

    if (!email || !email.trim()) {
      throw new AuthServiceError('Email is required', 'VALIDATION_ERROR');
    }

    if (!validateEmail(email)) {
      throw new AuthServiceError('Invalid email format', 'VALIDATION_ERROR');
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      throw new AuthServiceError(passwordValidation.errors.join('. '), 'VALIDATION_ERROR');
    }

    if (!firstName || !firstName.trim()) {
      throw new AuthServiceError('First name is required', 'VALIDATION_ERROR');
    }

    if (!lastName || !lastName.trim()) {
      throw new AuthServiceError('Last name is required', 'VALIDATION_ERROR');
    }

    const validRoles: AppUserRole[] = ['admin', 'coach', 'athlete'];
    if (!validRoles.includes(role)) {
      throw new AuthServiceError('Invalid role', 'VALIDATION_ERROR');
    }
  }

  /**
   * Handle Supabase sign-up errors
   */
  private handleSignUpError(error: SupabaseAuthError): AuthServiceError {
    const message = error.message || 'An authentication error occurred';
    const code = error.status?.toString();

    if (
      message.toLowerCase().includes('already registered') ||
      message.toLowerCase().includes('already exists') ||
      message.toLowerCase().includes('user already') ||
      code === '422'
    ) {
      return new AuthServiceError('An account with this email already exists', 'DUPLICATE_EMAIL');
    }

    return new AuthServiceError(message, code);
  }

  /**
   * Handle general Supabase errors
   */
  private handleError(error: SupabaseAuthError): AuthServiceError {
    return new AuthServiceError(
      error.message || 'An authentication error occurred',
      error.status?.toString()
    );
  }
}

export const authService = new AuthService();
