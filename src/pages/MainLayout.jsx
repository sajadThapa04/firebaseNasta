// src/components/Layouts/MainLayout.jsx
import React, { useState, useEffect } from "react";
import HeadersLayouts from "../components/Layouts/HeadersLayouts";
import FootersLayouts from "../components/Layouts/FootersLayouts";
import { Outlet } from "react-router-dom";

/**
 * MainLayout component
 * Wraps pages with Header and Footer
 * Uses <Outlet /> to render the nested route content
 */
function MainLayout() {
  const [darkMode, setDarkMode] = useState(() => {
    // Check localStorage for saved preference or use system preference
    const savedMode = localStorage.getItem("darkMode");
    if (savedMode !== null) return JSON.parse(savedMode);
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    // Apply dark mode class to document
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    // Save preference to localStorage
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(!darkMode);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header with dark mode props */}
      <HeadersLayouts darkMode={darkMode} toggleDarkMode={toggleDarkMode} />

      {/* Page content - flex-grow ensures footer stays at bottom */}
      <main className="flex-grow">
        <Outlet context={{ darkMode, toggleDarkMode }} />
      </main>

      {/* Footer */}
      <FootersLayouts darkMode={darkMode} />
    </div>
  );
}

export default MainLayout;
