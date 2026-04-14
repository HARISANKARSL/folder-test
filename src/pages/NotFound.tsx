import { useLocation, Link, useNavigate } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );

    // Auto-redirect invalid admin routes to login after 3 seconds
    if (location.pathname.startsWith('/admin')) {
      const timer = setTimeout(() => {
        navigate('/', { replace: true });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [location.pathname, navigate]);

  // Determine appropriate redirect based on the invalid route
  const getRedirectPath = () => {
    if (location.pathname.startsWith('/admin')) return '/';
    if (location.pathname.startsWith('/user')) return '/user';
    if (location.pathname.startsWith('/service-provider')) return '/service-provider/dashboard';
    if (location.pathname.startsWith('/heritage-guide')) return '/heritage-guide';
    return '/';
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-6 p-8 max-w-md">
        <h1 className="text-6xl font-bold text-primary">404</h1>
        <h2 className="text-2xl font-semibold text-foreground">Page Not Found</h2>
        <p className="text-muted-foreground">
          The page <code className="bg-muted px-2 py-1 rounded text-sm">{location.pathname}</code> doesn't exist.
        </p>
        
        {location.pathname.startsWith('/admin') && (
          <div className="bg-warning/20 border border-warning/40 rounded-lg p-4">
            <p className="text-sm text-warning-foreground">
              Admin routes are not available. Redirecting to login in 3 seconds...
            </p>
          </div>
        )}

        <div className="space-y-3">
          <Link 
            to={getRedirectPath()} 
            className="inline-block px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary-dark transition-colors"
          >
            Go to Dashboard
          </Link>
          <br />
          <Link 
            to="/" 
            className="text-accent hover:text-accent-dark underline text-sm"
          >
            Return to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
