import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@motus/auth';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email: string };
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    await authService.resetPassword(email);

    return NextResponse.json(
      { data: { success: true, message: 'Password reset email sent' } },
      { status: 200 }
    );
  } catch (error) {
    console.error('Password reset error:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Password reset failed',
      },
      { status: 500 }
    );
  }
}
