// components/UI/Checkbox.jsx
import React from "react";

function Checkbox({
  label,
  checked,
  onChange,
  disabled = false,
  className = "",
}) {
  return (
    <label
      className={`flex items-center space-x-3 cursor-pointer ${className}`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
      />
      {label && <span className="text-sm text-gray-700">{label}</span>}
    </label>
  );
}

export default Checkbox;
