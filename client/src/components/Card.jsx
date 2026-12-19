import React from 'react';

const Card = ({ children, className = '', title, subtitle, action, footer }) => {
  return (
    <div
      className={`surface rounded-2xl overflow-hidden transition-all duration-200 ${className}`}
    >
      {(title || subtitle || action) && (
        <div className="border-b border-sand-200/80 px-6 py-4 bg-sand-50/60 flex items-center justify-between gap-4">
          <div>
            {title && (
              <h3 className="text-base font-bold text-sand-900 font-display">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-xs text-sand-500 mt-0.5 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className="p-6">{children}</div>
      {footer && (
        <div className="border-t border-sand-200/80 px-6 py-3.5 bg-sand-50/60">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;
