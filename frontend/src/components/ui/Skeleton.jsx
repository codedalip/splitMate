import React from 'react';

export const Skeleton = ({ className = '', ...props }) => {
  return (
    <div
      className={`animate-pulse bg-white/[0.08] rounded-xl ${className}`}
      {...props}
    />
  );
};
