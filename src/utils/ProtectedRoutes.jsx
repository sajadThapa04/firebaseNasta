// src/components/ProtectedRoutes.jsx
import React from "react";
import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";
import {
  selectIsAuthenticated,
  selectAuthChecked,
} from "../stores/slices/auth.slice";
/**
 * ProtectedRoutes component
 * Wraps any route that should be accessible only to authenticated users
 */
function ProtectedRoutes() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const authChecked = useSelector(selectAuthChecked); // Wait until auth state is known

  if (!authChecked) {
    // Optionally, you can show a loading spinner here
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-gray-600">Checking authentication...</p>
      </div>
    );
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

export default ProtectedRoutes;
