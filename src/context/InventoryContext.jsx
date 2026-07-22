import { createContext, useContext, useState, useEffect } from 'react';
import { initialInventory } from '../data/initialInventory';
import { useUI } from './UIContext';

const InventoryContext = createContext();

const getStatus = (stock) => {
  if (stock > 20) return 'Healthy Stock';
  if (stock >= 10 && stock <= 20) return 'Medium Stock';
  return 'Low Stock';
};

export const InventoryProvider = ({ children }) => {
  const [inventory, setInventory] = useState(initialInventory);
  const { addNotification } = useUI();

  const resetInventory = () => {
    setInventory(initialInventory);
  };

  const updateInventory = (extractedProducts, invoiceMeta) => {
    setInventory(prev => {
      let newInventory = [...prev];
      
      extractedProducts.forEach(product => {
        const index = newInventory.findIndex(item => item.name.toLowerCase() === product.productName.toLowerCase());
        
        if (index !== -1) {
          const currentItem = newInventory[index];
          const newStock = currentItem.stock + product.quantity;
          
          newInventory[index] = {
            ...currentItem,
            stock: newStock,
            status: getStatus(newStock),
            lastUpdated: new Date().toISOString(),
            purchaseHistory: [
              {
                invoiceNumber: invoiceMeta.invoiceNumber,
                supplier: invoiceMeta.supplier,
                quantityAdded: product.quantity,
                purchaseDate: new Date().toISOString(),
              },
              ...(currentItem.purchaseHistory || [])
            ]
          };
        }
      });
      return newInventory;
    });

    addNotification({
      title: 'Inventory Updated',
      message: `${extractedProducts.length} products updated from invoice ${invoiceMeta.invoiceNumber}.`,
      type: 'success'
    });
  };

  const findProduct = (name) => inventory.find(item => item.name.toLowerCase() === name.toLowerCase());
  const getLowStockProducts = () => inventory.filter(item => item.stock < 10);
  const getInventoryValue = () => inventory.reduce((total, item) => total + (item.stock * 150), 0); // mock calculation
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
