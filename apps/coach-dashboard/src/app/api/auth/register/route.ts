import { NextRequest, NextResponse } from 'next/server';
import { authService, type RegisterCredentials } from '@motus/auth';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as RegisterCredentials;
    const { email, password, firstName, lastName, role } = body;

    if (!email || !password || !firstName || !lastName || !role) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    if (!['athlete', 'coach'].includes(role)) {
      return NextResponse.json(
        { error: 'Invalid role' },
        { status: 400 }
      );
    }

    const session = await authService.signUp({
      email,
      password,
      firstName,
      lastName,
      role,
    });

    return NextResponse.json(
      {
        data: {
          user: session.user,
          accessToken: session.accessToken,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Registration failed',
      },
      { status: 400 }
    );
  }
}
