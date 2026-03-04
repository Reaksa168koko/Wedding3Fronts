import React from "react";
import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

const ProtectRoute = ({ allowedRoles }) => {
  const { user, token, loading } = useSelector(
    (state) => state.auth
  );

  if (loading) return <div>Loading...</div>;

  // Not logged in
  if (!token || !user) {
    return <Navigate to="/" replace />;
  }

  // Role check
  if (
    allowedRoles &&
    !allowedRoles.includes(user.role)
  ) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default ProtectRoute;