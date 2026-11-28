
import { Navigate } from 'react-router-dom';

export default function AdminRoute({ children }) {

  // Get login details from the current tab
  const token = sessionStorage.getItem('urbanbiteToken');

  let user = null;

  try {
    user = JSON.parse(
      sessionStorage.getItem('urbanbiteUser') || 'null'
    );
  } catch {
    user = null;
  }

  // Check whether the user is logged in
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // Only Admin can access the dashboard
  if (user.role !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }

  return children;
}
