import { Navigate, Outlet } from "react-router-dom";

const RoleProtectedRoute = ({ allowedRoles }) => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // Update this property based on your login response.
  const userRole = user.role?.trim().toLowerCase();

  const permittedRoles = allowedRoles.map((role) => role.trim().toLowerCase());

  if (!userRole) {
    return <Navigate to="/login" replace />;
  }

  if (!permittedRoles.includes(userRole)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default RoleProtectedRoute;
