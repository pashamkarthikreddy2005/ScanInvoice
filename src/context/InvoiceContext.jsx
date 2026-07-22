import { createContext, useContext, useState } from 'react';
import { useUI } from './UIContext';

const InvoiceContext = createContext();

export const InvoiceProvider = ({ children }) => {
  const [invoiceHistory, setInvoiceHistory] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [timeline, setTimeline] = useState([
    { id: '1', time: new Date().toISOString(), title: 'Application Started', description: 'System initialized successfully', icon: 'Power' },
    { id: '2', time: new Date().toISOString(), title: 'Inventory Loaded', description: 'Initial mock data loaded', icon: 'Database' },
    { id: '3', time: new Date().toISOString(), title: 'System Ready', description: 'scanInvoice is ready for demo', icon: 'CheckCircle' },
  ]);
  const { addNotification } = useUI();

  const resetInvoices = () => {
    setInvoiceHistory([]);
    setAuditLogs([]);
    setTimeline([
      { id: '1', time: new Date().toISOString(), title: 'Application Started', description: 'System initialized successfully', icon: 'Power' },
      { id: '2', time: new Date().toISOString(), title: 'Inventory Loaded', description: 'Initial mock data loaded', icon: 'Database' },
      { id: '3', time: new Date().toISOString(), title: 'System Ready', description: 'scanInvoice is ready for demo', icon: 'CheckCircle' },
    ]);
  };

  const logAction = (action, details) => {
    const time = new Date().toISOString();
    setAuditLogs(prev => [{ id: Date.now().toString(), time, action, details }, ...prev]);
  };

  const addTimelineEvent = (title, description, icon) => {
    setTimeline(prev => [{ id: Date.now().toString(), time: new Date().toISOString(), title, description, icon }, ...prev]);
  };

  const addInvoiceToHistory = (invoice) => {
    setInvoiceHistory(prev => [{ id: Date.now().toString(), processedAt: new Date().toISOString(), ...invoice }, ...prev]);
    logAction('Invoice Processed', `Invoice ${invoice.invoiceNumber} from ${invoice.supplier} processed`);
    addTimelineEvent('Invoice Parsed', `Parsed invoice from ${invoice.supplier}`, 'FileText');
  };

  return (
    <InvoiceContext.Provider value={{
      invoiceHistory,
      addInvoiceToHistory,
      auditLogs,
      logAction,
      timeline,
      addTimelineEvent,
      resetInvoices
    }}>
      {children}
    </InvoiceContext.Provider>
  );
};

export const useInvoices = () => useContext(InvoiceContext);
