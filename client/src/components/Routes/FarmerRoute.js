import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/auth";

const FarmerRoute = () => {
  const [auth] = useAuth();

  // Check if user is logged in and is a farmer (role = 1)
  if (!auth?.user) {
    return <Navigate to="/login" />;
  }

  if (auth.user.role !== 1) {
    return <Navigate to="/dashboard/user" />;
  }

  return <Outlet />;
};

export default FarmerRoute;
