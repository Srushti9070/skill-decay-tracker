import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LoadingState } from './LoadingState.jsx';

export function ProtectedRoute({ children, requireOnboarding = true }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingState label="Opening your greenhouse…" />;
  }

  if (!user) {
    return <Navigate to="/auth?mode=login" state={{ from: location }} replace />;
  }

  if (
    requireOnboarding &&
    (!user.onboardingCompleted || user.selectedSkills.length === 0)
  ) {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
}
