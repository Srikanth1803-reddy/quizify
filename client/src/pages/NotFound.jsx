import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import Button from '../components/Button';

const NotFound = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <div className="p-5 bg-white rounded-3xl border border-sand-200 shadow-card text-brand-600 mb-6">
        <Compass size={44} />
      </div>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-terracotta-600 mb-2">
        Error 404
      </p>
      <h1 className="text-4xl font-extrabold text-sand-900 font-display tracking-tight mb-2">
        Page not found
      </h1>
      <p className="text-sand-500 text-sm max-w-sm mb-8 leading-relaxed">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link to="/dashboard">
        <Button>Return to Workspace</Button>
      </Link>
    </div>
  );
};

export default NotFound;
