// components/UI/List.jsx
import React from "react";

function List({
  items,
  renderItem,
  className = "",
  emptyMessage = "No items found",
}) {
  if (!items || items.length === 0) {
    return (
      <div className={`text-center text-gray-500 py-8 ${className}`}>
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {items.map((item, index) => (
        <div
          key={index}
          className="bg-white border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors duration-200"
        >
          {renderItem(item, index)}
        </div>
      ))}
    </div>
  );
}

List.Item = ({ children, className = "" }) => (
  <div
    className={`bg-white border border-gray-200 rounded-lg p-4 ${className}`}
  >
    {children}
  </div>
);

export default List;
