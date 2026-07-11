import { NextResponse } from 'next/server';
import { authService } from '@motus/auth';

export async function POST() {
  try {
    await authService.signOut();
    return NextResponse.json({ data: { success: true } }, { status: 200 });
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Logout failed',
      },
      { status: 500 }
    );
  }
}
