'use client';

import { ProtectedRoute, useAuthContext } from '@motus/auth';

export default function Home() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}

function DashboardContent() {
  const { session, signOut } = useAuthContext();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-center font-mono text-sm">
        <h1 className="text-4xl font-bold mb-4">Coach Dashboard</h1>
        <p className="text-lg text-gray-600 mb-4">Welcome to the Motus Coach Dashboard</p>
        {session && (
          <div className="mt-4">
            <p className="text-sm text-gray-500 mb-2">Logged in as: {session.user.email}</p>
            <button
              onClick={() => signOut()}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Sign Out
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
