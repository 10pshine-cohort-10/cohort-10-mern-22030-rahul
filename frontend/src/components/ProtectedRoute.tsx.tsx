import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading, restoreError, retryRestore } = useAuth();

  if (loading) return <p>Loading...</p>;

  if (!user && restoreError) {
    return (
      <main className="auth-page">
        <p role="alert">We could not reach the server to restore your session.</p>
        <button type="button" onClick={retryRestore}>
          Try again
        </button>
      </main>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}