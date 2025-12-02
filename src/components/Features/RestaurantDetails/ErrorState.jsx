import React from "react";

function ErrorState({ error, darkMode, navigate }) {
  return (
    <div
      className={`min-h-screen ${
        darkMode ? "bg-gray-900" : "bg-gray-50"
      } py-8`}>
      <div className="max-w-6xl mx-auto px-4 text-center">
        <h1
          className={`text-2xl font-bold ${
            darkMode ? "text-white" : "text-gray-900"
          } mb-4`}>
          {error || "Restaurant not found"}
        </h1>
        <button
          onClick={() => navigate("/restaurants")}
          className={`px-6 py-3 rounded-lg font-medium ${
            darkMode
              ? "bg-orange-500 hover:bg-orange-600 text-white"
              : "bg-orange-500 hover:bg-orange-600 text-white"
          }`}>
          Back to Restaurants
        </button>
      </div>
    </div>
  );
}

export default ErrorState;
