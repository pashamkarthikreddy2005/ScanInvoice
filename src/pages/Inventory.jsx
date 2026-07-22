import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInventory } from '../context/InventoryContext';
import { Search, Filter, ArrowUpDown, MoreVertical, X, TrendingUp, Package, Clock, ShoppingCart, Info } from 'lucide-react';
import clsx from 'clsx';
import { format } from 'date-fns';

export default function Inventory() {
  const { inventory } = useInventory();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
  const [selectedProduct, setSelectedProduct] = useState(null);

  const categories = ['All', ...new Set(inventory.map(i => i.category))];

  const filteredAndSorted = useMemo(() => {
    let result = inventory;
    
    // Filter
    if (categoryFilter !== 'All') {
      result = result.filter(i => i.category === categoryFilter);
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

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Healthy Stock': return <span className="px-2.5 py-1 text-xs font-medium bg-emerald-100 text-emerald-700 rounded-full border border-emerald-200">Healthy Stock</span>;
      case 'Medium Stock': return <span className="px-2.5 py-1 text-xs font-medium bg-yellow-100 text-yellow-700 rounded-full border border-yellow-200">Medium Stock</span>;
      case 'Low Stock': return <span className="px-2.5 py-1 text-xs font-medium bg-red-100 text-red-700 rounded-full border border-red-200">Low Stock</span>;
      default: return null;
    }
  };

  return (
    <div className="space-y-6 relative h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
          <p className="text-gray-500 mt-1">Manage and view your current stock levels.</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search products..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all premium-shadow"
            />
          </div>
          <div className="relative">
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="appearance-none bg-white border border-gray-200 rounded-lg pl-4 pr-10 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all premium-shadow text-gray-700 cursor-pointer"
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
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-gray-50/80 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="p-4 cursor-pointer hover:bg-gray-100 transition-colors" onClick={() => handleSort('name')}>
                  <div className="flex items-center gap-2">Product <ArrowUpDown size={14} /></div>
                </th>
                <th className="p-4">Category</th>
                <th className="p-4 cursor-pointer hover:bg-gray-100 transition-colors" onClick={() => handleSort('stock')}>
                  <div className="flex items-center gap-2">Current Stock <ArrowUpDown size={14} /></div>
                </th>
                <th className="p-4">Unit</th>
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
                    transition={{ delay: index * 0.05 }}
                    key={item.id}
                    onClick={() => setSelectedProduct(item)}
                    className="hover:bg-gray-50/80 transition-colors cursor-pointer group"
                  >
                    <td className="p-4 font-medium text-gray-900 group-hover:text-emerald-700 transition-colors">{item.name}</td>
                    <td className="p-4 text-sm text-gray-500">{item.category}</td>
                    <td className="p-4 font-semibold text-gray-700">{item.stock}</td>
                    <td className="p-4 text-sm text-gray-500">{item.unit}</td>
                    <td className="p-4">{getStatusBadge(item.status)}</td>
                    <td className="p-4 text-sm text-gray-400">{format(new Date(item.lastUpdated), 'dd MMM yyyy, HH:mm')}</td>
                    <td className="p-4 text-gray-400 group-hover:text-emerald-600"><MoreVertical size={16} /></td>
                  </motion.tr>
                ))}
              </AnimatePresence>
              {filteredAndSorted.length === 0 && (
                <tr>
                  <td colSpan="7" className="p-12 text-center text-gray-500">
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right-side Drawer */}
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

              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">{selectedProduct.name}</h3>
                  <div className="flex items-center gap-3 mt-2">
                    {getStatusBadge(selectedProduct.status)}
                    <span className="text-sm text-gray-500">{selectedProduct.category}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Current Stock</p>
                    <p className="text-2xl font-bold text-gray-900">{selectedProduct.stock} <span className="text-sm font-medium text-gray-500">{selectedProduct.unit}</span></p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Primary Supplier</p>
                    <p className="text-sm font-semibold text-gray-900 truncate">{selectedProduct.supplier}</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
                    <Info size={16} className="text-emerald-600" />
                    AI Insights
                  </h4>
                  <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl">
                    <p className="text-sm text-emerald-800 leading-relaxed">
                      {selectedProduct.stock > 20 
                        ? 'Stock levels are optimal. No immediate replenishment required.' 
                        : selectedProduct.stock > 10 
                          ? 'Stock is depleting steadily. Consider reordering in the next 14 days.' 
                          : 'Critical stock level! AI recommends generating a purchase order immediately.'}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
                    <ShoppingCart size={16} className="text-emerald-600" />
                    Purchase History
                  </h4>
                  {(!selectedProduct.purchaseHistory || selectedProduct.purchaseHistory.length === 0) ? (
                    <div className="text-center p-8 bg-gray-50 border border-gray-100 rounded-xl border-dashed">
                      <Clock size={24} className="mx-auto text-gray-400 mb-2" />
                      <p className="text-sm text-gray-500">No recent purchases found.</p>
                      <p className="text-xs text-gray-400 mt-1">Scan an invoice to add history.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {selectedProduct.purchaseHistory.map((ph, idx) => (
                        <div key={idx} className="flex justify-between items-center p-3 border border-gray-100 rounded-lg hover:border-emerald-200 transition-colors">
                          <div>
                            <p className="text-sm font-medium text-gray-900">Inv: {ph.invoiceNumber}</p>
                            <p className="text-xs text-gray-500">{ph.supplier}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-emerald-600">+{ph.quantityAdded} {selectedProduct.unit}</p>
                            <p className="text-xs text-gray-400">{format(new Date(ph.purchaseDate), 'dd MMM')}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
                    <TrendingUp size={16} className="text-emerald-600" />
                    Stock Timeline
                  </h4>
                  <div className="h-32 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-center p-4">
                     <p className="text-xs text-gray-400 text-center">Interactive chart will be rendered here.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
