// components/UI/Spinner.jsx
import React from "react";

function Spinner({
  size = "medium",
  variant = "primary",
  className = "",
  ...props
}) {
  const sizes = {
    small: "w-4 h-4",
    medium: "w-8 h-8",
    large: "w-12 h-12",
    xlarge: "w-16 h-16",
  };

  const variants = {
    primary: "text-purple-600",
    secondary: "text-gray-600",
    white: "text-white",
    success: "text-green-600",
    danger: "text-red-600",
  };

  return (
    <div
      className={`inline-block animate-spin rounded-full border-2 border-solid border-current border-r-transparent ${sizes[size]} ${variants[variant]} ${className}`}
      role="status"
      {...props}
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
}

// Container component for centered spinner
Spinner.Center = ({ children, className = "", ...props }) => (
  <div
    className={`flex items-center justify-center p-8 ${className}`}
    {...props}
  >
    {children}
  </div>
);

// Full page spinner overlay
Spinner.FullPage = ({ message, ...props }) => (
  <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white bg-opacity-90 backdrop-blur-sm">
    <Spinner size="xlarge" {...props} />
    {message && (
      <p className="mt-4 text-gray-600 text-sm font-medium">{message}</p>
    )}
  </div>
);

// Button spinner for loading states
Spinner.Button = ({ variant = "white", ...props }) => (
  <Spinner size="small" variant={variant} {...props} />
);

// Text spinner with loading text
Spinner.WithText = ({
  text = "Loading...",
  size = "medium",
  variant = "primary",
  className = "",
}) => (
  <div className={`inline-flex items-center space-x-3 ${className}`}>
    <Spinner size={size} variant={variant} />
    <span className="text-gray-600 text-sm">{text}</span>
  </div>
);

// Gradient spinner variant
Spinner.Gradient = ({ size = "medium", className = "" }) => (
  <div
    className={`
      inline-block animate-spin rounded-full 
      bg-gradient-to-r from-purple-600 to-pink-600 
      ${sizes[size]} ${className}
    `}
    style={{
      mask: "radial-gradient(farthest-side, #0000 70%, #000 0)",
      WebkitMask: "radial-gradient(farthest-side, #0000 70%, #000 0)",
    }}
    role="status"
  >
    <span className="sr-only">Loading...</span>
  </div>
);

// Dots spinner variant
Spinner.Dots = ({ size = "medium", variant = "primary", className = "" }) => {
  const dotSizes = {
    small: "w-1.5 h-1.5",
    medium: "w-2 h-2",
    large: "w-3 h-3",
    xlarge: "w-4 h-4",
  };

  return (
    <div className={`flex items-center space-x-1 ${className}`}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className={`
            rounded-full ${dotSizes[size]} ${variants[variant]}
            animate-bounce
          `}
          style={{ animationDelay: `${i * 0.1}s` }}
        />
      ))}
    </div>
  );
};

export default Spinner;
