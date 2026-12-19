import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Menu, Radio, Layers } from 'lucide-react';
import Button from './Button';
import Badge from './Badge';

const roleBadgeVariant = {
  admin: 'terracotta',
  host: 'primary',
  student: 'success'
};

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white/90 backdrop-blur-md border-b border-sand-200 sticky top-0 z-40 px-4 sm:px-6 py-3.5 flex items-center justify-between">
      <div className="flex items-center space-x-3">
        {user && (
          <button
            onClick={onToggleSidebar}
            className="md:hidden text-sand-600 hover:text-sand-900 p-2 rounded-xl hover:bg-sand-100 transition-colors"
            aria-label="Toggle sidebar"
          >
            <Menu size={20} />
          </button>
        )}
        <Link
          to={user ? '/dashboard' : '/login'}
          className="flex items-center space-x-2.5 group"
        >
          <span className="h-9 w-9 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-sm group-hover:bg-brand-700 transition-colors">
            <Layers size={18} strokeWidth={2.4} />
          </span>
          <div className="leading-none">
            <span className="text-lg font-extrabold font-display tracking-tight text-sand-900 block">
              Quiz<span className="text-brand-600">loom</span>
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-sand-400 hidden sm:block">
              Assessment Studio
            </span>
          </div>
        </Link>
      </div>

      <div className="flex items-center space-x-2.5 sm:space-x-3.5">
        <Link
          to="/live/join"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold px-3.5 py-2 rounded-full bg-terracotta-50 text-terracotta-700 border border-orange-200 hover:bg-terracotta-100 transition-colors"
        >
          <Radio size={13} className="animate-pulse" />
          <span>Join Live</span>
        </Link>

        {user ? (
          <>
            <Link
              to="/profile"
              className="flex items-center space-x-2.5 pl-1.5 pr-3 py-1 rounded-full border border-sand-200 bg-sand-50 hover:bg-white hover:border-sand-300 transition-all"
            >
              <div className="h-7 w-7 rounded-full bg-brand-600 text-white flex items-center justify-center text-xs font-bold">
                {user.name ? user.name[0].toUpperCase() : 'U'}
              </div>
              <span className="hidden sm:inline text-xs font-semibold text-sand-800 max-w-[140px] truncate">
                {user.name}
              </span>
              <Badge variant={roleBadgeVariant[user.role] || 'info'} className="capitalize">
                {user.role}
              </Badge>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="space-x-1.5 rounded-full px-3.5"
            >
              <LogOut size={13} />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </>
        ) : (
          <div className="flex items-center space-x-2">
            <Link to="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link to="/register">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
