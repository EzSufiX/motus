'use client';

import { PublicOnlyRoute } from '@motus/auth';

export default function RegisterPage() {
  return (
    <PublicOnlyRoute>
      <div className="flex min-h-screen flex-col items-center justify-center p-24">
        <div className="z-10 max-w-5xl w-full items-center justify-center font-mono text-sm">
          <h1 className="text-4xl font-bold mb-4">Register</h1>
          <p className="text-lg text-gray-600 mb-4">Register page placeholder</p>
          <p className="text-sm text-gray-500">Authentication powered by Supabase</p>
        </div>
      </div>
    </PublicOnlyRoute>
  );
}
