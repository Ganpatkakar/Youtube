import { useAuth } from '../auth/AuthContext';
import { Navigate } from 'react-router';

export function LoginPage() {
  const { loading, authenticated } = useAuth();

  if (!loading && authenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const startGoogleLogin = () => {
    // Full browser navigation (not fetch) so OAuth redirects & cookies work
    window.location.href = '/auth/google';
  };

  return (
    <main style={{ padding: 24 }}>
      <h1>Sign In</h1>
      <button type="button" onClick={startGoogleLogin}>
        Continue with Google
      </button>
    </main>
  );
}