import React from "react";

function LoadingState({ darkMode }) {
  return (
    <div
      className={`min-h-screen ${
        darkMode ? "bg-gray-900" : "bg-gray-50"
      } py-8`}>
      <div className="max-w-6xl mx-auto px-4">
        <div className="animate-pulse space-y-6">
          <div
            className={`h-8 w-32 rounded-lg ${
              darkMode ? "bg-gray-700" : "bg-gray-200"
            }`}></div>
          <div
            className={`h-96 rounded-2xl ${
              darkMode ? "bg-gray-700" : "bg-gray-200"
            }`}></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div
              className={`h-64 rounded-xl ${
                darkMode ? "bg-gray-700" : "bg-gray-200"
              }`}></div>
            <div
              className={`h-64 rounded-xl ${
                darkMode ? "bg-gray-700" : "bg-gray-200"
              }`}></div>
            <div
              className={`h-64 rounded-xl ${
                darkMode ? "bg-gray-700" : "bg-gray-200"
              }`}></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoadingState;
