import React from 'react';
import { Search } from 'lucide-react';

const SearchBar = ({
  value,
  onChange,
  placeholder = 'Search...',
  onSearch,
  className = '',
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(value);
  };

  return (
    <form onSubmit={handleSubmit} className={`relative flex items-center ${className}`}>
      <div className="absolute left-3.5 pointer-events-none text-sand-400">
        <Search size={16} />
      </div>
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full bg-white border border-sand-200 hover:border-sand-300 focus:border-brand-600 focus:ring-4 focus:ring-brand-500/20 rounded-xl pl-10 pr-4 py-2.5 text-sm text-sand-900 placeholder-sand-400 focus:outline-none transition-all duration-150"
      />
    </form>
  );
};

export default SearchBar;
