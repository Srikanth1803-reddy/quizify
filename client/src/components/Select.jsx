import React from 'react';

const Select = ({
  label,
  name,
  value,
  onChange,
  options = [],
  error,
  required = false,
  className = '',
  placeholder = 'Select an option',
  ...props
}) => {
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-sand-600 mb-1.5">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      <select
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className={`w-full bg-white border ${
          error
            ? 'border-rose-400 focus:ring-rose-200 focus:border-rose-500'
            : 'border-sand-200 hover:border-sand-300 focus:ring-brand-500/20 focus:border-brand-600'
        } text-sand-900 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-4 transition-all duration-150`}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="text-xs text-rose-600 mt-1 block">{error}</span>}
    </div>
  );
};

export default Select;
