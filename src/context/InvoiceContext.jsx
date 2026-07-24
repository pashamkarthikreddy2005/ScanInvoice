import { createContext, useContext, useState } from 'react';
import { useUI } from './UIContext';
import { useInventory } from './InventoryContext';

const InvoiceContext = createContext();

export const InvoiceProvider = ({ children }) => {
  const [invoiceHistory, setInvoiceHistory] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const { addNotification } = useUI();
  
  const inventoryContext = useInventory();
  const revertInventoryChanges = inventoryContext?.revertInventoryChanges;

  const resetInvoices = () => {
    setInvoiceHistory([]);
    setAuditLogs([]);
    setTimeline([]);
  };

  const logAction = (action, details) => {
    const time = new Date().toISOString();
    setAuditLogs(prev => [{ id: Date.now().toString(), time, action, details }, ...prev]);
  };

  const addTimelineEvent = (title, description, icon) => {
    setTimeline(prev => [{ id: Date.now().toString(), time: new Date().toISOString(), title, description, icon }, ...prev]);
  };

  const addInvoiceToHistory = (invoice) => {
    const newInvoiceRecord = {
      id: Date.now().toString(),
      processedAt: new Date().toISOString(),
      scanType: invoice.scanType || 'purchase', // 'purchase' or 'sales'
      ...invoice
    };

    setInvoiceHistory(prev => [newInvoiceRecord, ...prev]);

    const isPurchase = (invoice.scanType || 'purchase') === 'purchase';
    logAction(
      isPurchase ? 'Purchase Invoice Processed' : 'Sales Invoice Processed',
      `${isPurchase ? 'Purchase' : 'Sales'} Invoice #${invoice.invoiceNumber} (${invoice.supplier || invoice.customer || 'Partner'}) processed.`
    );

    addTimelineEvent(
      isPurchase ? 'Purchase Invoice Parsed' : 'Sales Invoice Parsed',
      `Parsed ${isPurchase ? 'Purchase' : 'Sales'} invoice #${invoice.invoiceNumber}`,
      'FileText'
    );
  };

  /**
   * Undo a specific invoice by ID, or undo the last scanned invoice if no ID is passed
   */
  const undoInvoice = (invoiceId = null) => {
    let targetInvoice = null;

    if (!invoiceId) {
      if (invoiceHistory.length === 0) return false;
      targetInvoice = invoiceHistory[0]; // most recent
    } else {
      targetInvoice = invoiceHistory.find(inv => inv.id === invoiceId);
    }

    if (!targetInvoice) return false;

    // Revert inventory stock and clean up matching item history records
    if (revertInventoryChanges) {
      revertInventoryChanges(
        targetInvoice.items,
        targetInvoice.scanType || 'purchase',
        targetInvoice.invoiceNumber
      );
    }

    // Remove from invoice history
    setInvoiceHistory(prev => prev.filter(inv => inv.id !== targetInvoice.id));

    // Audit log & timeline
    logAction(
      'Invoice Undone',
      `Undone ${targetInvoice.scanType || 'purchase'} invoice #${targetInvoice.invoiceNumber}`
    );
    addTimelineEvent(
      'Invoice Undone',
      `Reverted stock from invoice #${targetInvoice.invoiceNumber}`,
      'RotateCcw'
    );

    return targetInvoice;
  };

  return (
    <InvoiceContext.Provider value={{
      invoiceHistory,
      addInvoiceToHistory,
      undoInvoice,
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
