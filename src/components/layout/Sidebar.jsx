import { Link, useLocation } from 'react-router-dom';
import { useUI } from '../../context/UIContext';
import { LayoutDashboard, Package, FileText, Clock, Settings, Bot, FileSpreadsheet, X } from 'lucide-react';
import clsx from 'clsx';

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Inventory', path: '/inventory', icon: Package },
  { name: 'Scan Invoice', path: '/scan', icon: FileText },
  { name: 'Invoice History', path: '/history', icon: Clock },
  { name: 'AI Assistant', path: '/chat', icon: Bot },
  { name: 'Audit Logs', path: '/audit', icon: FileSpreadsheet },
];

export const Sidebar = () => {
  const { isSidebarOpen, toggleSidebar } = useUI();
  const location = useLocation();

  if (!isSidebarOpen) return null;

  return (
    <>
      {/* Mobile Backdrop Overlay (Does not push main UI) */}
      <div 
        onClick={toggleSidebar}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 lg:hidden transition-opacity"
        aria-hidden="true"
      />

      {/* Sidebar Container: Fixed Overlay on Mobile, Fixed/Static Panel on Desktop */}
      <aside className="fixed lg:static top-0 left-0 bottom-0 z-50 lg:z-20 w-64 bg-white border-r border-gray-200 flex flex-col h-screen shrink-0 premium-shadow">
        <div className="h-16 flex items-center justify-between px-6 border-b border-gray-100">
          <span className="text-xl font-bold text-emerald-600 tracking-tight flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white">
              <Package size={20} />
            </div>
            scanInvoice
          </span>
          {/* Close button for Mobile */}
          <button 
            onClick={toggleSidebar}
            className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4 px-3 flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => {
                  // Auto close sidebar on mobile when navigating
                  if (window.innerWidth < 1024) {
                    toggleSidebar();
                  }
                }}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative overflow-hidden',
                  isActive 
                    ? 'bg-emerald-50 text-emerald-700 font-medium' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500 rounded-r" />
                )}
                <Icon size={20} className={isActive ? 'text-emerald-600' : 'text-gray-400 group-hover:text-gray-600'} />
                <span>{item.name}</span>
              </Link>
            );
          })}

          <div className="mt-8 mb-2 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            System
          </div>
          
          <Link 
            to="/settings" 
            onClick={() => {
              if (window.innerWidth < 1024) {
                toggleSidebar();
              }
            }}
            className={clsx("flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-gray-600 hover:bg-gray-50", location.pathname === '/settings' && "bg-emerald-50 text-emerald-700")}
          >
            <Settings size={20} className="text-gray-400" />
            <span>Settings</span>
          </Link>
        </nav>
        
        <div className="p-4 border-t border-gray-100">
          <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl p-4 text-white shadow-lg relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-16 h-16 bg-white/20 rounded-full blur-xl"></div>
            <p className="text-sm font-medium mb-1 relative z-10">Premium Demo</p>
            <p className="text-xs text-emerald-50 relative z-10 opacity-80">AI Inventory Assistant</p>
          </div>
        </div>
      </aside>
    </>
  );
};
