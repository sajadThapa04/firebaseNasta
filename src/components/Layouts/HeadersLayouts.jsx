// src/components/Layouts/HeadersLayouts.jsx
import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  logoutUser,
  selectIsAuthenticated,
  selectUser,
} from "../../stores/slices/auth.slice";
import { getDocument } from "../../firebase/firestoreDb";
import NavBar from "./NavBar";

function HeadersLayouts({ darkMode = false, toggleDarkMode = () => {} }) {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectUser);
  const [isRestaurantOwner, setIsRestaurantOwner] = useState(false);

  // Fetch user data when authentication state changes
  useEffect(() => {
    const fetchUserType = async () => {
      if (isAuthenticated && user?.uid) {
        try {
          const userDoc = await getDocument("users", user.uid);
          setIsRestaurantOwner(userDoc?.userType === "restaurant_owner");
        } catch (error) {
          console.error("Error fetching user type:", error);
          setIsRestaurantOwner(false);
        }
      } else {
        setIsRestaurantOwner(false);
      }
    };

    fetchUserType();
  }, [isAuthenticated, user]);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      setIsRestaurantOwner(false); // Reset on logout
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <>
      <NavBar
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        user={user}
        onUserLogout={handleLogout}
        isAuthenticated={isAuthenticated}
        isRestaurantOwner={isRestaurantOwner}
      />
    </>
  );
}

export default HeadersLayouts;
