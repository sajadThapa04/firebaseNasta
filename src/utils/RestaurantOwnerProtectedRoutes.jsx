// src/components/RestaurantOwnerProtectedRoutes.jsx
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";
import {
  selectIsAuthenticated,
  selectAuthChecked,
  selectUser,
} from "../stores/slices/auth.slice";
import { getDocument } from "../firebase/firestoreDb";
function RestaurantOwnerProtectedRoutes() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const authChecked = useSelector(selectAuthChecked);
  const currentAuthUser = useSelector(selectUser);
  const [userData, setUserData] = useState(null);
  const [loadingUserData, setLoadingUserData] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      if (currentAuthUser?.uid) {
        try {
          setLoadingUserData(true);
          const userDoc = await getDocument("users", currentAuthUser.uid);
          setUserData(userDoc);
        } catch (error) {
          console.error("Error fetching user data:", error);
        } finally {
          setLoadingUserData(false);
        }
      } else {
        setLoadingUserData(false);
      }
    };

    if (isAuthenticated && currentAuthUser) {
      fetchUserData();
    } else {
      setLoadingUserData(false);
    }
  }, [isAuthenticated, currentAuthUser]);

  if (!authChecked || loadingUserData) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-gray-600">Checking permissions...</p>
      </div>
    );
  }

  // First check if user is authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Then check if user is restaurant owner
  const isRestaurantOwner = userData?.userType === "restaurant_owner";

  if (!isRestaurantOwner) {
    // Redirect non-restaurant owners to home page
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default RestaurantOwnerProtectedRoutes;
