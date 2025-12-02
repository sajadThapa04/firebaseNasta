// components/UI/Card.jsx
import React from "react";

function Card({ children, className = "", hover = false, onClick, ...props }) {
  return (
    <div
      className={`
        bg-white rounded-xl border border-gray-200 
        shadow-sm overflow-hidden
        ${
          hover
            ? "hover:shadow-md transition-shadow duration-200 cursor-pointer"
            : ""
        }
        ${className}
      `}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
}

Card.Header = ({ children, className = "" }) => (
  <div className={`p-6 border-b border-gray-200 ${className}`}>{children}</div>
);

Card.Body = ({ children, className = "" }) => (
  <div className={`p-6 ${className}`}>{children}</div>
);

Card.Footer = ({ children, className = "" }) => (
  <div className={`p-6 border-t border-gray-200 bg-gray-50 ${className}`}>
    {children}
  </div>
);

export default Card;
