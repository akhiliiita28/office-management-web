import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function ProtectedRoute() {
  // Checks your Redux store to see if the user is logged in
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) {
    // If not logged in, bounce them back to the login page
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If logged in, render the layout and pages
  return <Outlet />;
}