// components/UI/Tooltip.jsx
import React, { useState, useRef } from 'react';

function Tooltip({ 
  content, 
  children, 
  position = 'top',
  className = '' 
}) {
  const [isVisible, setIsVisible] = useState(false);
  const timeoutRef = useRef(null);

  const showTooltip = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(true);
  };

  const hideTooltip = () => {
    timeoutRef.current = setTimeout(() => {
      setIsVisible(false);
    }, 100);
  };

  const positions = {
    top: 'bottom-full left-1/2 transform -translate-x-1/2 -translate-y-2 mb-2',
    bottom: 'top-full left-1/2 transform -translate-x-1/2 translate-y-2 mt-2',
    left: 'right-full top-1/2 transform -translate-y-1/2 -translate-x-2 mr-2',
    right: 'left-full top-1/2 transform -translate-y-1/2 translate-x-2 ml-2'
  };

  return (
    <div 
      className={`relative inline-block ${className}`}
      onMouseEnter={showTooltip}
      onMouseLeave={hideTooltip}
      onFocus={showTooltip}
      onBlur={hideTooltip}
    >
      {children}
      {isVisible && (
        <div
          className={`
            absolute z-50 px-3 py-2 text-sm text-white bg-gray-900 rounded-lg 
            shadow-lg whitespace-nowrap transition-opacity duration-200
            ${positions[position]}
          `}
          style={{ animation: 'fadeIn 0.2s ease-out' }}
        >
          {content}
          <div className={`
            absolute w-2 h-2 bg-gray-900 transform rotate-45
            ${position === 'top' && 'top-full left-1/2 -translate-x-1/2 -translate-y-1'}
            ${position === 'bottom' && 'bottom-full left-1/2 -translate-x-1/2 translate-y-1'}
            ${position === 'left' && 'left-full top-1/2 -translate-y-1/2 -translate-x-1'}
            ${position === 'right' && 'right-full top-1/2 -translate-y-1/2 translate-x-1'}
          `} />
        </div>
      )}
    </div>
  );
}

export default Tooltip;