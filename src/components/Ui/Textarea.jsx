// components/UI/Textarea.jsx
import React from 'react';

function Textarea({ 
  value, 
  onChange, 
  placeholder, 
  rows = 4,
  disabled = false,
  className = '',
  ...props 
}) {
  return (
    <textarea
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      disabled={disabled}
      className={`
        w-full px-4 py-2 
        border border-gray-300 rounded-lg 
        focus:ring-2 focus:ring-purple-500 focus:border-transparent 
        outline-none transition-all duration-200
        placeholder:text-gray-400
        disabled:opacity-50 disabled:cursor-not-allowed
        resize-vertical
        ${className}
      `}
      {...props}
    />
  );
}

export default Textarea;