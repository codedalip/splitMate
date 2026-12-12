import React from 'react';

export const Avatar = ({
  name = '',
  color = '#1E6EF3',
  size = 'md',
  className = '',
}) => {
  const getInitials = (str) => {
    if (!str) return '?';
    const parts = str.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  const sizes = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base font-bold',
    xl: 'w-16 h-16 text-xl font-bold',
  };

  return (
    <div
      style={{ backgroundColor: color }}
      className={`rounded-full flex items-center justify-center font-semibold text-white shadow-soft-sm shrink-0 select-none ${
        sizes[size] || sizes.md
      } ${className}`}
      title={name}
    >
      {getInitials(name)}
    </div>
  );
};
