import React from 'react';
import { Menu, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from './ThemeToggle';

const Header = ({ setSidebarOpen }) => {
  const { user } = useAuth();

  return (
    <header className="h-16 bg-surface border-b border-border flex items-center justify-between px-4 lg:px-8 z-10">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 -ml-2 rounded-md text-text-muted hover:bg-surface-hover lg:hidden"
        >
          <Menu className="h-6 w-6" />
        </button>
        
        {/* Can add breadcrumbs or page title here */}
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <ThemeToggle />
        
        <button className="p-2 rounded-full text-text-muted hover:bg-surface-hover hover:text-text-main relative">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500"></span>
        </button>

        <div className="h-8 w-px bg-border mx-1"></div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-text-main">{user?.name}</p>
            <p className="text-xs text-text-muted capitalize">{user?.role}</p>
          </div>
          <div className="h-9 w-9 rounded-full bg-primary-100 flex items-center justify-center overflow-hidden border border-border">
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt={user.name} className="h-full w-full object-cover" />
            ) : (
              <span className="text-primary-700 font-medium text-sm">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
