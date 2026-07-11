import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@motus/auth';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email: string; password: string };
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const session = await authService.signIn({ email, password });

    return NextResponse.json(
      {
        data: {
          user: session.user,
          accessToken: session.accessToken,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Login failed',
      },
      { status: 401 }
    );
  }
}
