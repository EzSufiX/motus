import { NextResponse } from 'next/server';
import { authService } from '@motus/auth';

export async function GET() {
  try {
    const session = await authService.getSession();

    if (!session) {
      return NextResponse.json(
        { error: 'No active session' },
        { status: 401 }
      );
    }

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
    console.error('Session error:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to fetch session',
      },
      { status: 500 }
    );
  }
}
