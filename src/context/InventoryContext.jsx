import { createContext, useContext, useState } from 'react';
import { initialInventory } from '../data/initialInventory';
import { useUI } from './UIContext';

const InventoryContext = createContext();

export const getStatus = (stock) => {
  if (stock > 20) return 'Healthy Stock';
  if (stock >= 10 && stock <= 20) return 'Medium Stock';
  if (stock > 0) return 'Low Stock';
  return 'Out of Stock';
};

export const InventoryProvider = ({ children }) => {
  const [inventory, setInventory] = useState(initialInventory);
  const { addNotification } = useUI();

  const resetInventory = () => {
    setInventory([]);
  };

  /**
   * Update Inventory from Scanned Invoice (Purchase or Sales)
   */
  const updateInventory = (extractedProducts, invoiceMeta, scanType = 'purchase') => {
    const isPurchase = scanType === 'purchase';

    setInventory(prev => {
      let newInventory = [...prev];

      extractedProducts.forEach(product => {
        const pName = (product.productName || product.product || product.name || 'Unnamed Product').trim();
        const pQty = Number(product.quantity) || 0;
        const pUnit = product.unit || 'Units';
        const pCategory = product.category || 'General';
        const pPrice = Number(product.price) || 150;

        const index = newInventory.findIndex(item => item.name.toLowerCase() === pName.toLowerCase());

        if (index !== -1) {
          // Existing product
          const currentItem = newInventory[index];
          const stockDelta = isPurchase ? pQty : -pQty;
          const newStock = Math.max(0, currentItem.stock + stockDelta);

          const historyKey = isPurchase ? 'purchaseHistory' : 'salesHistory';
          const historyEntry = {
            invoiceNumber: invoiceMeta.invoiceNumber,
            partner: invoiceMeta.supplier || invoiceMeta.customer || 'Unknown Partner',
            quantity: pQty,
            date: new Date().toISOString(),
            scanType,
          };

          newInventory[index] = {
            ...currentItem,
            stock: newStock,
            price: pPrice || currentItem.price || 150,
            unit: pUnit || currentItem.unit,
            category: pCategory !== 'General' ? pCategory : currentItem.category,
            status: getStatus(newStock),
            lastUpdated: new Date().toISOString(),
            [historyKey]: [historyEntry, ...(currentItem[historyKey] || [])]
          };
        } else {
          // New product
          const initialStock = isPurchase ? pQty : 0;

          newInventory.push({
            id: Date.now().toString() + Math.random().toString(36).substr(2, 4),
            name: pName,
            category: pCategory,
            stock: initialStock,
            unit: pUnit,
            price: pPrice,
            lastUpdated: new Date().toISOString(),
            supplier: invoiceMeta.supplier || invoiceMeta.customer || 'N/A',
            status: getStatus(initialStock),
            purchaseHistory: isPurchase ? [{
              invoiceNumber: invoiceMeta.invoiceNumber,
              partner: invoiceMeta.supplier || 'Unknown Supplier',
              quantity: pQty,
              date: new Date().toISOString(),
              scanType: 'purchase'
            }] : [],
            salesHistory: !isPurchase ? [{
              invoiceNumber: invoiceMeta.invoiceNumber,
              partner: invoiceMeta.customer || 'Unknown Customer',
              quantity: pQty,
              date: new Date().toISOString(),
              scanType: 'sales'
            }] : []
          });
        }
      });

      return newInventory;
    });

    addNotification({
      title: isPurchase ? 'Purchase Stock Added' : 'Sales Stock Deducted',
      message: `${extractedProducts.length} items updated from ${isPurchase ? 'Purchase' : 'Sales'} Invoice #${invoiceMeta.invoiceNumber}.`,
      type: 'success'
    });
  };

  /**
   * Revert (Undo) stock changes and remove invoice records from inventory items
   */
  const revertInventoryChanges = (items, scanType, invoiceNumber = null) => {
    const isPurchase = scanType === 'purchase';

    setInventory(prev => {
      let updated = [];

      prev.forEach(item => {
        // Find if this item was part of the undone invoice
        const matchedProduct = (items || []).find(
          p => (p.productName || p.product || p.name || '').trim().toLowerCase() === item.name.toLowerCase()
        );

        if (matchedProduct) {
          const pQty = Number(matchedProduct.quantity) || 0;
          // Undo purchase: subtract stock; Undo sales: add stock back
          const stockDelta = isPurchase ? -pQty : pQty;
          const newStock = Math.max(0, item.stock + stockDelta);

          // Clean up purchase/sales history records matching invoiceNumber
          const updatedPurchaseHistory = (item.purchaseHistory || []).filter(
            ph => !invoiceNumber || String(ph.invoiceNumber) !== String(invoiceNumber)
          );
          const updatedSalesHistory = (item.salesHistory || []).filter(
            sh => !invoiceNumber || String(sh.invoiceNumber) !== String(invoiceNumber)
          );

          // If stock drops to 0 AND it has no other history, remove product from list entirely
          if (newStock === 0 && updatedPurchaseHistory.length === 0 && updatedSalesHistory.length === 0) {
            return; // don't push to updated
          }

          updated.push({
            ...item,
            stock: newStock,
            status: getStatus(newStock),
            purchaseHistory: updatedPurchaseHistory,
            salesHistory: updatedSalesHistory,
            lastUpdated: new Date().toISOString()
          });
        } else {
          updated.push(item);
        }
      });

      return updated;
    });

    addNotification({
      title: 'Stock Changes Reverted',
      message: `Reverted stock additions/deductions for ${items ? items.length : 0} items.`,
      type: 'warning'
    });
  };

  const findProduct = (name) => inventory.find(item => item.name.toLowerCase() === name.toLowerCase());
  const getLowStockProducts = () => inventory.filter(item => item.stock < 10);
  const getInventoryValue = () => inventory.reduce((total, item) => total + (item.stock * (item.price || 150)), 0);
  const searchProducts = (term) => inventory.filter(item => item.name.toLowerCase().includes(term.toLowerCase()));
  const filterProducts = (category) => category === 'All' ? inventory : inventory.filter(item => item.category === category);
  const sortProducts = (method) => {
    return [...inventory].sort((a, b) => {
      if (method === 'stock') return b.stock - a.stock;
      if (method === 'alpha') return a.name.localeCompare(b.name);
      return 0;
    });
  };

  return (
    <InventoryContext.Provider value={{
      inventory,
      updateInventory,
      revertInventoryChanges,
      findProduct,
      getLowStockProducts,
      getInventoryValue,
      searchProducts,
      filterProducts,
      sortProducts,
      resetInventory
    }}>
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => useContext(InventoryContext);
