// src/App.jsx
import React, { useEffect } from "react";
import { RouterProvider, createBrowserRouter, Navigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";

import {
  setupAuthListener,
  selectAuthChecked,
} from "./stores/slices/auth.slice";
import ProtectedRoutes from "./utils/ProtectedRoutes";
import AdminProtectedRoutes from "./utils/AdminProtectedRoutes";
import RestaurantOwnerProtectedRoutes from "./utils/RestaurantOwnerProtectedRoutes";

import {
  MainLayout,
  Home,
  Login,
  SignUp,
  AddRestaurants,
  AdminPanel,
  RestaurantDetails, // Add this import
} from "./pages";
import AllRestaurants from "./pages/AllRestaurants";
import { Spinner } from "./components/Ui";

function App() {
  const dispatch = useDispatch();
  const authChecked = useSelector(selectAuthChecked);

  useEffect(() => {
    const unsubscribe = setupAuthListener(dispatch);
    return () => {
      if (unsubscribe && typeof unsubscribe === "function") {
        unsubscribe();
      }
    };
  }, [dispatch]);

  if (!authChecked) {
    return <Spinner.FullPage message="Checking authentication..." />;
  }

  const router = createBrowserRouter([
    {
      path: "/",
      element: <MainLayout />,
      children: [
        { path: "/", element: <Home /> },
        { path: "/login", element: <Login /> },
        { path: "/signup", element: <SignUp /> },
        { path: "/restaurants", element: <AllRestaurants /> },
        { path: "/restaurant/:id", element: <RestaurantDetails /> }, // Add this route

        // Protected routes for all authenticated users
        {
          element: <ProtectedRoutes />,
          children: [
            // Routes that any authenticated user can access
            // { path: "/profile", element: <Profile /> },
            // { path: "/gallery", element: <Gallerypage /> },
          ],
        },

        // Restaurant owner only protected routes
        {
          element: <RestaurantOwnerProtectedRoutes />,
          children: [{ path: "/add-restaurant", element: <AddRestaurants /> }],
        },

        // Admin-only protected routes
        {
          element: <AdminProtectedRoutes />,
          children: [{ path: "/admin", element: <AdminPanel /> }],
        },

        // Catch-all: redirect to home
        { path: "*", element: <Navigate to="/" replace /> },
      ],
    },
  ]);

  return <RouterProvider router={router} />;
}

export default App;
