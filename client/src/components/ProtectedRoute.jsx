import { Navigate } from "react-router";

// <ProtectedRoute user={user} role="admin">...</ProtectedRoute>
// - no user                      -> <Navigate to="/login" replace />
// - role given and user.role !== role -> <p>Access denied</p>
// - otherwise                    -> children
export default function ProtectedRoute({ user, role, children }) {
  // TODO
  return null;
}
