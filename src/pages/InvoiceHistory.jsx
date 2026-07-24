import { useState } from 'react';
import { useInvoices } from '../context/InvoiceContext';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Search, Calendar, ChevronRight, X, RotateCcw, ShoppingCart, Tag } from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';

export default function InvoiceHistory() {
  const { invoiceHistory, undoInvoice } = useInvoices();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const filteredInvoices = invoiceHistory.filter(inv => 
    (inv.supplier || inv.customer || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
    (inv.invoiceNumber || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUndo = (invoiceId) => {
    undoInvoice(invoiceId);
    if (selectedInvoice && selectedInvoice.id === invoiceId) {
      setSelectedInvoice(null);
    }
  };

  return (
    <div className="space-y-6 relative h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Invoice History</h1>
          <p className="text-gray-500 mt-1">Audit log of all scanned Purchase and Sales invoices.</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search invoices..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all premium-shadow"
            />
          </div>
        </div>
      </div>

      {invoiceHistory.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-100 premium-shadow flex-1 flex flex-col items-center justify-center p-12 text-center">
          <div className="w-20 h-20 bg-gray-50 text-gray-400 rounded-full flex items-center justify-center mb-6">
            <FileText size={32} />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Invoices Scanned Yet</h3>
          <p className="text-gray-500 max-w-sm mb-6 text-sm">
            Upload a Purchase or Sales invoice to automatically build your transaction history.
          </p>
          <Link to="/scan" className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-emerald-700 transition-colors shadow-sm">
            Scan Invoice
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          <AnimatePresence>
            {filteredInvoices.map((inv, idx) => {
              const isPurchase = (inv.scanType || 'purchase') === 'purchase';
              return (
                <motion.div
                  key={inv.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="bg-white p-6 rounded-2xl border border-gray-100 premium-shadow hover:border-gray-300 transition-all group flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div 
                    className="flex items-center gap-5 cursor-pointer flex-1"
                    onClick={() => setSelectedInvoice(inv)}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                      isPurchase ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {isPurchase ? <ShoppingCart size={22} /> : <Tag size={22} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="font-bold text-gray-900 text-lg group-hover:text-emerald-700 transition-colors">
                          {inv.supplier || inv.customer || 'Partner'}
                        </h3>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          isPurchase ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {isPurchase ? 'Purchase (Buy)' : 'Sales (Sell)'}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-gray-500">
                        <span className="font-semibold text-gray-700">#{inv.invoiceNumber}</span>
                        <span className="flex items-center gap-1 text-xs"><Calendar size={13} /> {inv.invoiceDate}</span>
                        <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs font-bold">{inv.items ? inv.items.length : 0} Items</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUndo(inv.id);
                      }}
                      className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                      title="Undo stock changes from this invoice"
                    >
                      <RotateCcw size={14} /> Undo Scan
                    </button>

                    <div 
                      onClick={() => setSelectedInvoice(inv)}
                      className="p-2 text-gray-400 group-hover:text-emerald-600 cursor-pointer"
                    >
                      <ChevronRight size={20} />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Invoice Details Modal */}
      <AnimatePresence>
        {selectedInvoice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedInvoice(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col relative z-10 overflow-hidden premium-shadow border border-gray-100"
            >
              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    (selectedInvoice.scanType || 'purchase') === 'purchase' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'
                  }`}>
                    <FileText size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {(selectedInvoice.scanType || 'purchase') === 'purchase' ? 'Purchase Invoice' : 'Sales Invoice'} Details
                    </h2>
                    <p className="text-sm font-semibold text-gray-500">#{selectedInvoice.invoiceNumber}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleUndo(selectedInvoice.id)}
                    className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                  >
                    <RotateCcw size={14} /> Undo Invoice
                  </button>
                  <button onClick={() => setSelectedInvoice(null)} className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                    <X size={20} />
                  </button>
                </div>
              </div>
              
              <div className="p-6 overflow-y-auto">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">
                      {(selectedInvoice.scanType || 'purchase') === 'purchase' ? 'Supplier' : 'Customer'}
                    </p>
                    <p className="font-bold text-gray-900 truncate">{selectedInvoice.supplier || selectedInvoice.customer}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Date</p>
                    <p className="font-bold text-gray-900">{selectedInvoice.invoiceDate}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 md:col-span-2">
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Processed On</p>
                    <p className="font-bold text-gray-900">{format(new Date(selectedInvoice.processedAt), 'dd MMM yyyy, HH:mm:ss')}</p>
                  </div>
                </div>

                <h3 className="font-bold text-gray-900 mb-4">Line Items</h3>
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                        <th className="p-4">Product Name</th>
                        <th className="p-4 text-right">Quantity</th>
                        <th className="p-4">Confidence</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {(selectedInvoice.items || []).map((item, i) => (
                        <tr key={i} className="hover:bg-gray-50/50">
                          <td className="p-4 font-medium text-gray-900">{item.productName}</td>
                          <td className={`p-4 font-bold text-right ${
                            (selectedInvoice.scanType || 'purchase') === 'purchase' ? 'text-emerald-600' : 'text-blue-600'
                          }`}>
                            {(selectedInvoice.scanType || 'purchase') === 'purchase' ? `+${item.quantity}` : `-${item.quantity}`} {item.unit}
                          </td>
                          <td className="p-4">
                            <span className="inline-flex items-center gap-1 text-xs font-semibold bg-gray-100 text-gray-700 px-2 py-1 rounded">
                              {item.confidence || 98}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
