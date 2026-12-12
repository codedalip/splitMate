import React from 'react';

export const Badge = ({
  children,
  variant = 'default',
  size = 'md',
  className = '',
  icon: Icon,
}) => {
  const variants = {
    default: 'bg-white/[0.06] text-slate-300 border-white/[0.1]',
    primary: 'bg-[#1E6EF3]/15 text-[#7EBDF7] border-[#1E6EF3]/30',
    success: 'bg-[#1E6EF3]/15 text-[#1E6EF3] border-[#1E6EF3]/30',
    danger: 'bg-white/[0.08] text-white border-white/[0.2]',
    warning: 'bg-white/[0.08] text-slate-200 border-white/[0.15]',
    info: 'bg-[#1E6EF3]/15 text-[#7EBDF7] border-[#1E6EF3]/30',
    purple: 'bg-[#1E6EF3]/15 text-[#7EBDF7] border-[#1E6EF3]/30',
  };

  const sizes = {
    xs: 'text-[10px] px-1.5 py-0.5 rounded-md gap-1',
    sm: 'text-xs px-2 py-0.5 rounded-lg gap-1.5',
    md: 'text-xs px-2.5 py-1 rounded-lg gap-1.5 font-medium',
    lg: 'text-sm px-3 py-1.5 rounded-xl gap-2 font-medium',
  };

  return (
    <span
      className={`inline-flex items-center border font-medium select-none ${variants[variant] || variants.default} ${
        sizes[size] || sizes.md
      } ${className}`}
    >
      {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
      {children}
    </span>
  );
};
