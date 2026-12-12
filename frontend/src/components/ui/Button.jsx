import React from 'react';
import { Loader2 } from 'lucide-react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  loading = false,
  onClick,
  type = 'button',
  icon: Icon,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#000000] disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]';

  const variants = {
    primary:
      'bg-[#1E6EF3] hover:bg-[#155cbf] text-white focus:ring-[#1E6EF3]',
    secondary:
      'bg-[#1E6EF3]/15 hover:bg-[#1E6EF3]/25 text-[#7EBDF7] border border-[#1E6EF3]/30 focus:ring-[#1E6EF3]',
    outline:
      'bg-[#111111] hover:bg-[#1a1a1a] text-slate-200 border border-white/[0.12] focus:ring-[#1E6EF3] hover:border-white/[0.22]',
    ghost:
      'bg-transparent hover:bg-white/[0.06] text-slate-400 hover:text-white focus:ring-slate-500',
    danger:
      'bg-[#1E6EF3] hover:bg-[#155cbf] text-white font-semibold focus:ring-[#1E6EF3]',
    dangerOutline:
      'bg-transparent hover:bg-white/[0.06] text-slate-300 border border-white/15 focus:ring-slate-400',
    success:
      'bg-[#1E6EF3] hover:bg-[#155cbf] text-white focus:ring-[#1E6EF3]',
  };

  const sizes = {
    xs: 'text-xs px-2.5 py-1.5 rounded-lg gap-1.5',
    sm: 'text-sm px-3.5 py-2 rounded-xl gap-2',
    md: 'text-sm px-4 py-2.5 rounded-xl gap-2 font-semibold',
    lg: 'text-base px-5 py-3 rounded-2xl gap-2.5 font-semibold',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${
        sizes[size] || sizes.md
      } ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      {children}
    </button>
  );
};
