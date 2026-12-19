import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  return (
    <div className="flex flex-col min-h-screen text-sand-900">
      <Navbar onToggleSidebar={toggleSidebar} />

      <div className="flex flex-1 relative">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-sand-900/35 backdrop-blur-[2px] z-20 md:hidden"
          ></div>
        )}

        <main className="flex-1 p-5 sm:p-8 overflow-y-auto max-w-7xl mx-auto w-full animate-fade-up">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
