import React from 'react';

const Input = React.forwardRef(({ 
  label, 
  error, 
  icon, 
  className = '', 
  containerClassName = '',
  id,
  ...props 
}, ref) => {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={`w-full ${containerClassName}`}>
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-text-main mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-muted">
            {icon}
          </div>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`
            block w-full rounded-md border 
            ${error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-border focus:ring-primary-500 focus:border-primary-500'} 
            bg-surface text-text-main placeholder-text-muted 
            px-3 py-2 text-sm shadow-sm
            ${icon ? 'pl-10' : ''}
            disabled:opacity-50 disabled:bg-surface-hover
            transition-colors
            ${className}
          `}
          {...props}
        />
      </div>
      {error && <p className="mt-1.5 text-sm text-red-500">{error}</p>}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;
