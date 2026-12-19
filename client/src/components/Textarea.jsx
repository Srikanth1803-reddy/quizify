import React from 'react';

const Textarea = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  error,
  required = false,
  rows = 4,
  className = '',
  ...props
}) => {
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-sand-600 mb-1.5">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        rows={rows}
        className={`w-full bg-white border ${
          error
            ? 'border-rose-400 focus:ring-rose-200 focus:border-rose-500'
            : 'border-sand-200 hover:border-sand-300 focus:ring-brand-500/20 focus:border-brand-600'
        } text-sand-900 placeholder-sand-400 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-4 transition-all duration-150 resize-none`}
        {...props}
      />
      {error && <span className="text-xs text-rose-600 mt-1 block">{error}</span>}
    </div>
  );
};

export default Textarea;
