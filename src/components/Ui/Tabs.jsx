// components/UI/Tabs.jsx
import React from 'react';

function Tabs({ 
  tabs, 
  activeTab, 
  onTabChange, 
  variant = 'default',
  className = '' 
}) {
  const variants = {
    default: 'border-b border-gray-200',
    pills: 'space-x-1'
  };

  const tabVariants = {
    default: {
      active: 'border-purple-600 text-purple-600',
      inactive: 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
    },
    pills: {
      active: 'bg-purple-100 text-purple-700 rounded-lg',
      inactive: 'text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100'
    }
  };

  return (
    <div className={`${variants[variant]} ${className}`}>
      <nav className={`flex ${variant === 'pills' ? 'space-x-1' : '-mb-px'}`}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`
              px-4 py-2 text-sm font-medium transition-all duration-200
              ${variant === 'default' ? 'border-b-2' : ''}
              ${activeTab === tab.id ? tabVariants[variant].active : tabVariants[variant].inactive}
              focus:outline-none focus:ring-2 focus:ring-purple-500
            `}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );
}

Tabs.Panel = ({ children, active, className = '' }) => {
  if (!active) return null;
  return <div className={`mt-4 ${className}`}>{children}</div>;
};

export default Tabs;