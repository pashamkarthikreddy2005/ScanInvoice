import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInventory } from '../context/InventoryContext';
import { useInvoices } from '../context/InvoiceContext';
import { Search, Filter, ArrowUpDown, MoreVertical, X, Package, ShoppingCart, Info, Tag, ArrowRight, RotateCcw } from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';

export default function Inventory() {
  const { inventory } = useInventory();
  const { invoiceHistory, undoInvoice } = useInvoices();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
  const [selectedProduct, setSelectedProduct] = useState(null);

  const categories = ['All', ...new Set(inventory.map(i => i.category || 'General'))];

  const filteredAndSorted = useMemo(() => {
    let result = inventory;
    
    // Filter
    if (categoryFilter !== 'All') {
      result = result.filter(i => (i.category || 'General') === categoryFilter);
    }
    
    // Search
    if (searchTerm) {
      result = result.filter(i => i.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    
    // Sort
    result = [...result].sort((a, b) => {
      if (sortConfig.key === 'stock') {
        return sortConfig.direction === 'asc' ? a.stock - b.stock : b.stock - a.stock;
      }
      return sortConfig.direction === 'asc' 
        ? a.name.localeCompare(b.name) 
        : b.name.localeCompare(a.name);
    });
    
    return result;
  }, [inventory, searchTerm, categoryFilter, sortConfig]);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleUndoScan = (invoiceNumber = null) => {
    let undone = null;
    if (invoiceNumber) {
      const match = invoiceHistory.find(inv => inv.invoiceNumber === invoiceNumber);
      if (match) {
        undone = undoInvoice(match.id);
      }
    } else {
      undone = undoInvoice(); // undo latest
    }

    if (undone && selectedProduct) {
      // Refresh selected product view
      const updatedItem = inventory.find(i => i.id === selectedProduct.id);
      setSelectedProduct(updatedItem || null);
    }
  };

  const lastInvoice = invoiceHistory.length > 0 ? invoiceHistory[0] : null;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Healthy Stock': return <span className="px-2.5 py-1 text-xs font-semibold bg-emerald-100 text-emerald-700 rounded-full border border-emerald-200">Healthy Stock</span>;
      case 'Medium Stock': return <span className="px-2.5 py-1 text-xs font-semibold bg-blue-100 text-blue-700 rounded-full border border-blue-200">Medium Stock</span>;
      case 'Low Stock': return <span className="px-2.5 py-1 text-xs font-semibold bg-amber-100 text-amber-700 rounded-full border border-amber-200">Low Stock</span>;
      case 'Out of Stock': return <span className="px-2.5 py-1 text-xs font-semibold bg-red-100 text-red-700 rounded-full border border-red-200">Out of Stock</span>;
      default: return <span className="px-2.5 py-1 text-xs font-semibold bg-gray-100 text-gray-600 rounded-full">{status}</span>;
    }
  };

  return (
    <div className="space-y-6 relative h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Live Inventory</h1>
          <p className="text-gray-500 mt-1">Stock levels automatically updated via GST invoices.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {lastInvoice && (
            <button
              onClick={() => handleUndoScan()}
              className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
              title="Undo last scanned GST invoice"
            >
              <RotateCcw size={14} className="text-amber-600" />
              Undo Last Scan (#{lastInvoice.invoiceNumber})
            </button>
          )}

          <div className="relative flex-1 sm:w-56">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search items..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all premium-shadow"
            />
          </div>
          <div className="relative">
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="appearance-none bg-white border border-gray-200 rounded-xl pl-4 pr-10 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all premium-shadow text-gray-700 cursor-pointer font-medium"
            >
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <Filter size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl premium-shadow overflow-hidden flex-1 flex flex-col">
        {filteredAndSorted.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mb-4">
              <Package size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-1">No Inventory Available</h3>
            <p className="text-gray-500 text-sm max-w-sm mb-6">
              {searchTerm || categoryFilter !== 'All' 
                ? 'No items match your filter criteria.' 
                : 'Inventory is empty (0 items). Scan a GST Purchase invoice to populate stock!'}
            </p>
            <Link to="/scan" className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-emerald-700 transition-colors inline-flex items-center gap-2">
              Scan Purchase Invoice <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="p-4 cursor-pointer hover:bg-gray-100 transition-colors" onClick={() => handleSort('name')}>
                    <div className="flex items-center gap-2">Product Name <ArrowUpDown size={14} /></div>
                  </th>
                  <th className="p-4">Category</th>
                  <th className="p-4 cursor-pointer hover:bg-gray-100 transition-colors" onClick={() => handleSort('stock')}>
                    <div className="flex items-center gap-2">Current Stock <ArrowUpDown size={14} /></div>
                  </th>
                  <th className="p-4">Unit</th>
                  <th className="p-4">Unit Price (Incl. GST)</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Last Updated</th>
                  <th className="p-4 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                <AnimatePresence>
                  {filteredAndSorted.map((item, index) => (
                    <motion.tr 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.04 }}
                      key={item.id}
                      onClick={() => setSelectedProduct(item)}
                      className="hover:bg-gray-50/80 transition-colors cursor-pointer group"
                    >
                      <td className="p-4 font-semibold text-gray-900 group-hover:text-emerald-700 transition-colors">{item.name}</td>
                      <td className="p-4 text-xs font-medium text-gray-500">{item.category || 'General'}</td>
                      <td className="p-4 font-bold text-gray-900">{item.stock}</td>
                      <td className="p-4 text-sm text-gray-500">{item.unit || 'Units'}</td>
                      <td className="p-4 text-sm font-semibold text-gray-700">₹{(item.price || 150).toFixed(2)}</td>
                      <td className="p-4">{getStatusBadge(item.status)}</td>
                      <td className="p-4 text-xs text-gray-400">{format(new Date(item.lastUpdated), 'dd MMM yyyy, HH:mm')}</td>
                      <td className="p-4 text-gray-400 group-hover:text-emerald-600"><MoreVertical size={16} /></td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Product Details Drawer */}
      <AnimatePresence>
        {selectedProduct && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            />
            <motion.div
              initial={{ x: '100%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-white premium-shadow z-50 border-l border-gray-100 flex flex-col"
            >
              <div className="h-16 flex items-center justify-between px-6 border-b border-gray-100 bg-gray-50/50 shrink-0">
                <h2 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                  <Package size={20} className="text-emerald-600" />
                  Product Details
                </h2>
                <button onClick={() => setSelectedProduct(null)} className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">{selectedProduct.name}</h3>
                  <div className="flex items-center gap-3 mt-2">
                    {getStatusBadge(selectedProduct.status)}
                    <span className="text-sm font-medium text-gray-500">{selectedProduct.category || 'General'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Current Stock</p>
                    <p className="text-2xl font-bold text-gray-900">{selectedProduct.stock} <span className="text-sm font-medium text-gray-500">{selectedProduct.unit}</span></p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Unit Rate (Incl. GST)</p>
                    <p className="text-2xl font-bold text-emerald-600">₹{(selectedProduct.price || 150).toFixed(2)}</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 flex items-center gap-2 mb-3">
                    <Info size={16} className="text-emerald-600" />
                    AI Stock Status
                  </h4>
                  <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl">
                    <p className="text-sm text-emerald-800 leading-relaxed">
                      {selectedProduct.stock > 20 
                        ? 'Stock is healthy. Ready for sales fulfillment.' 
                        : selectedProduct.stock > 0
                          ? 'Stock is getting low. Consider scanning a purchase invoice soon.' 
                          : 'Product is OUT OF STOCK. Scan a purchase invoice to replenish!'}
                    </p>
                  </div>
                </div>

                {/* Purchase History */}
                <div>
                  <h4 className="font-semibold text-gray-900 flex items-center gap-2 mb-3">
                    <ShoppingCart size={16} className="text-emerald-600" />
                    Purchase History (Stock Additions)
                  </h4>
                  {(!selectedProduct.purchaseHistory || selectedProduct.purchaseHistory.length === 0) ? (
                    <div className="text-center p-6 bg-gray-50 border border-gray-100 rounded-xl border-dashed">
                      <p className="text-xs text-gray-400">No purchase invoices recorded yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedProduct.purchaseHistory.map((ph, idx) => (
                        <div key={idx} className="flex justify-between items-center p-3 border border-gray-100 rounded-xl hover:border-emerald-200 transition-colors">
                          <div>
                            <p className="text-xs font-bold text-gray-900">Invoice #{ph.invoiceNumber}</p>
                            <p className="text-xs text-gray-500">{ph.partner}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className="text-xs font-bold text-emerald-600">+{ph.quantity} {selectedProduct.unit}</p>
                              <p className="text-[10px] text-gray-400">{format(new Date(ph.date), 'dd MMM, HH:mm')}</p>
                            </div>
                            <button
                              onClick={() => handleUndoScan(ph.invoiceNumber)}
                              className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-xs transition-colors"
                              title="Undo this purchase scan"
                            >
                              <RotateCcw size={12} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Sales History */}
                <div>
                  <h4 className="font-semibold text-gray-900 flex items-center gap-2 mb-3">
                    <Tag size={16} className="text-blue-600" />
                    Sales History (Stock Deductions)
                  </h4>
                  {(!selectedProduct.salesHistory || selectedProduct.salesHistory.length === 0) ? (
                    <div className="text-center p-6 bg-gray-50 border border-gray-100 rounded-xl border-dashed">
                      <p className="text-xs text-gray-400">No sales invoices recorded yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedProduct.salesHistory.map((sh, idx) => (
                        <div key={idx} className="flex justify-between items-center p-3 border border-gray-100 rounded-xl hover:border-blue-200 transition-colors">
                          <div>
                            <p className="text-xs font-bold text-gray-900">Invoice #{sh.invoiceNumber}</p>
                            <p className="text-xs text-gray-500">{sh.partner}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className="text-xs font-bold text-blue-600">-{sh.quantity} {selectedProduct.unit}</p>
                              <p className="text-[10px] text-gray-400">{format(new Date(sh.date), 'dd MMM, HH:mm')}</p>
                            </div>
                            <button
                              onClick={() => handleUndoScan(sh.invoiceNumber)}
                              className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-xs transition-colors"
                              title="Undo this sales scan"
                            >
                              <RotateCcw size={12} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
