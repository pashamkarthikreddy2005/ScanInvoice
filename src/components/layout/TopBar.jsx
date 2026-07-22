import { Menu, Search, Bell, User } from 'lucide-react';
import { useUI } from '../../context/UIContext';
import { motion, AnimatePresence } from 'framer-motion';

export const TopBar = () => {
  const { toggleSidebar, notifications, clearNotifications } = useUI();
  const unreadCount = notifications.length;

  return (
    <header className="h-16 bg-white/80 backdrop-blur-md border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-10 transition-all">
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="p-2 -ml-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
        >
          <Menu size={20} />
        </button>
        
        <div className="relative hidden md:block">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Global search..." 
            className="pl-9 pr-4 py-2 w-64 bg-gray-50 border-none rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative group">
          <button className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors relative">
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
            )}
          </button>
          
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all transform origin-top-right z-50">
            <div className="p-4 border-b border-gray-50 flex justify-between items-center">
              <h3 className="font-semibold text-gray-900">Notifications</h3>
              {unreadCount > 0 && (
                <button onClick={clearNotifications} className="text-xs text-emerald-600 hover:text-emerald-700">Clear all</button>
              )}
            </div>
            <div className="max-h-64 overflow-y-auto">
              {unreadCount === 0 ? (
                <div className="p-6 text-center text-sm text-gray-500">No new notifications</div>
              ) : (
                notifications.map(note => (
                  <div key={note.id} className="p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <p className="text-sm font-medium text-gray-900">{note.title}</p>
                    <p className="text-xs text-gray-500 mt-1">{note.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
        
        <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-medium cursor-pointer border border-emerald-200">
          <User size={16} />
        </div>
      </div>
    </header>
  );
};
