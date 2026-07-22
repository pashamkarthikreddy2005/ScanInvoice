import { createContext, useContext, useState } from 'react';

const UIContext = createContext();

export const UIProvider = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [isDemoMode, setIsDemoMode] = useState(true);

  const toggleSidebar = () => setIsSidebarOpen(prev => !prev);
  
  const addNotification = (notification) => {
    setNotifications(prev => [{ id: Date.now().toString(), time: new Date().toISOString(), ...notification }, ...prev]);
  };
  
  const clearNotifications = () => setNotifications([]);

  return (
    <UIContext.Provider value={{
      isSidebarOpen,
      toggleSidebar,
      notifications,
      addNotification,
      clearNotifications,
      isDemoMode,
      setIsDemoMode
    }}>
      {children}
    </UIContext.Provider>
  );
};

export const useUI = () => useContext(UIContext);
