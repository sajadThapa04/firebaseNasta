// components/UI/Select.jsx
import React from "react";
import { FiChevronDown } from "react-icons/fi";

function Select({
  options,
  value,
  onChange,
  placeholder = "Select an option",
  disabled = false,
  className = "",
  darkMode,
  ...props
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`
          w-full pl-4 pr-10 py-2 
          border border-gray-300 rounded-lg 
          focus:ring-2 focus:ring-purple-500 focus:border-transparent 
          outline-none transition-all duration-200
          appearance-none bg-white
          disabled:opacity-50 disabled:cursor-not-allowed
          
          ${className}
          
        `}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none w-4 h-4" />
    </div>
  );
}

export default Select;
