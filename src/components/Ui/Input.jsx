// components/UI/Input.jsx
import React from "react";
import { FiSearch } from "react-icons/fi";

function Input({
  type = "text",
  placeholder,
  value,
  onChange,
  icon,
  className = "",
  darkMode, // Extract darkMode prop so it doesn't get passed to DOM
  ...props
}) {
  const hasIcon = icon !== undefined;

  return (
    <div className="relative w-full">
      {hasIcon && (
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
          {icon}
        </div>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={`
          w-full pl-${hasIcon ? "10" : "4"} pr-4 py-2 
          border border-gray-300 rounded-lg 
          focus:ring-2 focus:ring-purple-500 focus:border-transparent 
          outline-none transition-all duration-200
          placeholder:text-gray-400
          ${
            darkMode
              ? "bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
              : "bg-white text-gray-900 placeholder:text-gray-500"
          }
          ${className}
        `}
        {...props} // darkMode is already extracted, so it won't be passed here
      />
    </div>
  );
}

// Example usage with search icon
Input.Search = (props) => (
  <Input icon={<FiSearch className="w-5 h-5" />} {...props} />
);

export default Input;
