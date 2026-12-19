import React from 'react';

const Badge = ({ children, variant = 'info', className = '' }) => {
  const variants = {
    primary: 'bg-brand-50 text-brand-700 border border-brand-200',
    secondary: 'bg-sand-100 text-sand-700 border border-sand-200',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    danger: 'bg-rose-50 text-rose-700 border border-rose-200',
    warning: 'bg-amber-50 text-amber-800 border border-amber-200',
    info: 'bg-sky-50 text-sky-700 border border-sky-200',
    terracotta: 'bg-terracotta-50 text-terracotta-700 border border-orange-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide ${variants[variant] || variants.info} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
