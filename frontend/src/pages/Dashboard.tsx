import { useAuth } from '../hooks/useAuth';

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <main className="auth-page">
      <h1>Dashboard</h1>
      <p>Welcome, {user?.name}</p>
      <button type="button" onClick={logout}>
        Log out
      </button>
    </main>
  );
}