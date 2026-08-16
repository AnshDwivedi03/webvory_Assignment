import React from 'react';
import { ArrowDown, ArrowRight, ArrowUp, AlertCircle } from 'lucide-react';

const PriorityBadge = ({ priority, className = '' }) => {
  const configs = {
    low: {
      color: 'text-gray-600 dark:text-gray-400',
      bg: 'bg-gray-100 dark:bg-gray-800/50',
      icon: <ArrowDown className="w-3 h-3 mr-1" />,
      label: 'Low'
    },
    medium: {
      color: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-50 dark:bg-blue-900/20',
      icon: <ArrowRight className="w-3 h-3 mr-1" />,
      label: 'Medium'
    },
    high: {
      color: 'text-orange-600 dark:text-orange-400',
      bg: 'bg-orange-50 dark:bg-orange-900/20',
      icon: <ArrowUp className="w-3 h-3 mr-1" />,
      label: 'High'
    },
    urgent: {
      color: 'text-red-600 dark:text-red-400',
      bg: 'bg-red-50 dark:bg-red-900/20',
      icon: <AlertCircle className="w-3 h-3 mr-1" />,
      label: 'Urgent'
    }
  };

  const config = configs[priority] || configs.medium;

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${config.bg} ${config.color} ${className}`}>
      {config.icon}
      {config.label}
    </span>
  );
};

export default PriorityBadge;
