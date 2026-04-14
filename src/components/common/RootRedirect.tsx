import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import KeycloakLogin from '@/pages/KeycloakLogin';

const RootRedirect = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, isInitialized } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user && isInitialized) {
      // Redirect to appropriate dashboard based on role
      const role = user.role || (user as any).userRole?.name;

      if (role === 'heritage-guide') {
        navigate('/heritage-guide', { replace: true });
      } else if (role === 'service-provider') {
        navigate('/service-provider/dashboard', { replace: true });
      } else {
        // Default to user dashboard
        navigate('/user', { replace: true });
      }
    }
  }, [isAuthenticated, user, isInitialized, navigate]);

  // If not authenticated, show Keycloak login page
  if (!isAuthenticated) {
    return <KeycloakLogin />;
  }

  // Show nothing while redirecting
  return null;
};

export default RootRedirect;
