import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  LayoutDashboard, Briefcase, Bell, Newspaper, Settings,
  LogOut, LogIn, Sun, Moon, PanelLeftClose, PanelLeft
} from 'lucide-react';
import { useState } from 'react';

export default function Sidebar() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: t('dashboard') },
    { to: '/portfolio', icon: Briefcase, label: t('portfolio') },
    { to: '/alerts', icon: Bell, label: t('alerts') },
    { to: '/news', icon: Newspaper, label: t('news') },
    { to: '/settings', icon: Settings, label: t('settings') },
  ];

  return (
    <aside className={`fixed top-0 left-0 h-full z-40 flex flex-col transition-all duration-300 border-r
      ${collapsed ? 'w-16' : 'w-56'}
      ${theme === 'dark' ? 'bg-gray-900 border-gray-800 text-white' : 'bg-white border-gray-200 text-gray-900'}
      max-md:${collapsed ? 'w-14' : 'w-48'}`}
    >
      <div className="flex items-center justify-between p-3 border-b border-inherit">
        {!collapsed && (
          <span className="text-lg font-bold bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
            StockPulse
          </span>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className="p-1.5 rounded-lg hover:bg-gray-700/30 transition">
          {collapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>

      <nav className="flex-1 py-3 space-y-1 px-2">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium
              ${isActive
                ? theme === 'dark'
                  ? 'bg-blue-600/20 text-blue-400'
                  : 'bg-blue-50 text-blue-600'
                : theme === 'dark'
                  ? 'text-gray-400 hover:text-white hover:bg-gray-800'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`
            }
          >
            <Icon size={18} />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 space-y-2 border-t border-inherit">
        <button
          onClick={toggleTheme}
          className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm transition
            ${theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-gray-800' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'}`}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          {!collapsed && <span>{theme === 'dark' ? t('light') : t('dark')}</span>}
        </button>

        {user ? (
          <button
            onClick={logout}
            className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm transition
              ${theme === 'dark' ? 'text-red-400 hover:bg-red-900/20' : 'text-red-600 hover:bg-red-50'}`}
          >
            <LogOut size={18} />
            {!collapsed && <span>{t('logout')}</span>}
          </button>
        ) : (
          <NavLink
            to="/login"
            className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm transition
              ${theme === 'dark' ? 'text-green-400 hover:bg-green-900/20' : 'text-green-600 hover:bg-green-50'}`}
          >
            <LogIn size={18} />
            {!collapsed && <span>{t('login')}</span>}
          </NavLink>
        )}
      </div>
    </aside>
  );
}
