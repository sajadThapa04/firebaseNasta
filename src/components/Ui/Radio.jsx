// components/UI/Radio.jsx
import React from 'react';

function Radio({ 
  label, 
  value, 
  checked, 
  onChange, 
  name,
  disabled = false,
  className = '' 
}) {
  return (
    <label className={`flex items-center space-x-3 cursor-pointer ${className}`}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="w-4 h-4 text-purple-600 border-gray-300 focus:ring-purple-500"
      />
      {label && <span className="text-sm text-gray-700">{label}</span>}
    </label>
  );
}

export default Radio;