import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ListTodo, 
  KanbanSquare, 
  Users, 
  LogOut,
  Globe
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ isOpen, setSidebarOpen }) => {
  const { logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { name: 'Tasks List', path: '/tasks', icon: <ListTodo className="w-5 h-5" /> },
    { name: 'Kanban Board', path: '/board', icon: <KanbanSquare className="w-5 h-5" /> },
    { name: 'Team Members', path: '/users', icon: <Users className="w-5 h-5" /> },
    { name: 'External Directory', path: '/external', icon: <Globe className="w-5 h-5" /> },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-surface border-r border-border transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-auto
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        flex flex-col
      `}>
        {/* Logo area */}
        <div className="flex items-center justify-center h-16 border-b border-border px-4">
          <div className="flex items-center gap-2">
            <div className="bg-primary-600 p-1.5 rounded-lg">
              <ListTodo className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-text-main tracking-tight">TaskDash</span>
          </div>
        </div>

        {/* Nav Links */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navItems.map((item) => {
            // Hide users tab if not admin (optional logic, showing for everyone for now)
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors
                  ${isActive 
                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' 
                    : 'text-text-muted hover:bg-surface-hover hover:text-text-main'}
                `}
                onClick={() => setSidebarOpen(false)}
              >
                {item.icon}
                {item.name}
              </NavLink>
            );
          })}
        </div>

        {/* User / Logout */}
        <div className="p-4 border-t border-border">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 text-text-muted hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg font-medium transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
