import React from 'react';
import { Inbox } from 'lucide-react';

const EmptyState = ({ 
  icon: Icon = Inbox, 
  title = 'No data found', 
  description = 'There is nothing to display right now.',
  action,
  className = ''
}) => {
  return (
    <div className={`flex flex-col items-center justify-center text-center p-8 bg-surface rounded-lg border border-border border-dashed ${className}`}>
      <div className="bg-surface-hover p-4 rounded-full mb-4">
        <Icon className="h-10 w-10 text-text-muted" />
      </div>
      <h3 className="text-lg font-semibold text-text-main mb-1">{title}</h3>
      <p className="text-sm text-text-muted max-w-sm mb-6">
        {description}
      </p>
      {action && (
        <div className="mt-2">
          {action}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
