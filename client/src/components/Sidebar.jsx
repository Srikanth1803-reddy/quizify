import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCog,
  BookOpen,
  History,
  PlusCircle,
  Radio,
  ShieldCheck,
  FolderKanban,
  Layers
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Badge from './Badge';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const role = user?.role || 'student';

  const roleLinks = {
    student: [
      { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Explore Quizzes', path: '/quizzes', icon: BookOpen },
      { name: 'My History', path: '/attempts', icon: History },
      { name: 'Live Arena', path: '/live/join', icon: Radio },
      { name: 'Account Settings', path: '/profile', icon: UserCog }
    ],
    host: [
      { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Quiz Studio', path: '/host/quizzes', icon: FolderKanban },
      { name: 'New Quiz', path: '/host/quizzes/new', icon: PlusCircle },
      { name: 'Live Rooms', path: '/host/live', icon: Radio },
      { name: 'Explore Catalog', path: '/quizzes', icon: BookOpen },
      { name: 'Account Settings', path: '/profile', icon: UserCog }
    ],
    admin: [
      { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Admin Console', path: '/admin', icon: ShieldCheck },
      { name: 'All Quiz Decks', path: '/host/quizzes', icon: FolderKanban },
      { name: 'Public Library', path: '/quizzes', icon: BookOpen },
      { name: 'Live Rooms', path: '/host/live', icon: Radio },
      { name: 'Admin Account', path: '/profile', icon: UserCog }
    ]
  };

  const links = roleLinks[role] || roleLinks.student;

  return (
    <aside
      className={`fixed md:sticky top-[65px] left-0 h-[calc(100vh-65px)] w-64 bg-paper border-r border-sand-200 transition-transform duration-250 z-30 md:translate-x-0 ${
        isOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full'
      }`}
    >
      <div className="p-5 flex flex-col h-full justify-between">
        <div className="space-y-6">
          <div>
            <span className="text-[10px] font-bold text-sand-400 uppercase tracking-[0.16em] px-3 block mb-3">
              Workspace
            </span>
            <nav className="space-y-1">
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
                        isActive
                          ? 'bg-brand-600 text-white shadow-sm'
                          : 'text-sand-600 hover:bg-sand-100 hover:text-sand-900'
                      }`
                    }
                  >
                    <Icon size={17} />
                    <span>{link.name}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {user && (
            <div className="rounded-2xl bg-sand-50 border border-sand-200 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-sand-900 truncate">
                  {user.name}
                </span>
                <Badge
                  variant={role === 'admin' ? 'terracotta' : role === 'host' ? 'primary' : 'success'}
                  className="capitalize shrink-0"
                >
                  {user.role}
                </Badge>
              </div>
              <p className="text-[11px] text-sand-500 truncate">{user.email}</p>
            </div>
          )}
        </div>

        <div className="border-t border-sand-200 pt-4 flex items-center justify-between text-[11px] text-sand-400 px-2">
          <span className="inline-flex items-center space-x-1.5 font-semibold text-sand-600">
            <Layers size={13} className="text-brand-600" />
            <span>Quizify v2</span>
          </span>
          <span>Live MERN</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
