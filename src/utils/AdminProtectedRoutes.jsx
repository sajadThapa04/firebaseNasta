// src/components/AdminProtectedRoutes.jsx
import React from "react";
import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";
import {
  selectIsAuthenticated,
  selectAuthChecked,
  selectUser, // Use selectUser instead of selectCurrentUser
} from "../stores/slices/auth.slice";

/**
 * AdminProtectedRoutes component
 * Wraps routes that should be accessible only to authenticated admin users
 */
function AdminProtectedRoutes() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const authChecked = useSelector(selectAuthChecked);
  const currentUser = useSelector(selectUser); // This gets the user object

  if (!authChecked) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-gray-600">Checking authentication...</p>
      </div>
    );
  }

  // First check if user is authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Then check if user is admin
  // Access userType from the user object
  const isAdmin = currentUser?.userType === "admin";

  if (!isAdmin) {
    // Redirect non-admin users to home page
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default AdminProtectedRoutes;
