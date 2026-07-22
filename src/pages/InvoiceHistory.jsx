import { useState } from 'react';
import { useInvoices } from '../context/InvoiceContext';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Search, Filter, Calendar, ChevronRight, X, Download } from 'lucide-react';
import { format } from 'date-fns';

export default function InvoiceHistory() {
  const { invoiceHistory } = useInvoices();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const filteredInvoices = invoiceHistory.filter(inv => 
    inv.supplier.toLowerCase().includes(searchTerm.toLowerCase()) || 
    inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 relative h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Invoice History</h1>
          <p className="text-gray-500 mt-1">View previously processed AI invoices.</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search invoices..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all premium-shadow"
            />
          </div>
        </div>
      </div>

      {invoiceHistory.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 premium-shadow flex-1 flex flex-col items-center justify-center p-12">
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
            <FileText size={32} className="text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No invoices yet</h3>
          <p className="text-gray-500 max-w-sm text-center">Invoices processed by the AI scanner will appear here automatically.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          <AnimatePresence>
            {filteredInvoices.map((inv, idx) => (
              <motion.div
                key={inv.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                onClick={() => setSelectedInvoice(inv)}
                className="bg-white p-6 rounded-2xl border border-gray-100 premium-shadow cursor-pointer hover:border-emerald-200 hover:shadow-md transition-all group flex items-center justify-between"
              >
                <div className="flex items-center gap-6">
                  <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                    <FileText size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg group-hover:text-emerald-700 transition-colors">{inv.supplier}</h3>
                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                      <span className="font-medium">#{inv.invoiceNumber}</span>
                      <span className="flex items-center gap-1"><Calendar size={14} /> {inv.invoiceDate}</span>
                      <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded text-xs font-bold">{inv.items.length} Products</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-semibold text-gray-900">Processed</p>
                    <p className="text-xs text-gray-400">{format(new Date(inv.processedAt), 'dd MMM yyyy, HH:mm')}</p>
                  </div>
                  <ChevronRight size={20} className="text-gray-400 group-hover:text-emerald-600 transition-colors" />
                </div>
              </motion.div>
            ))}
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
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                    <FileText size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Invoice Details</h2>
                    <p className="text-sm text-gray-500">#{selectedInvoice.invoiceNumber}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="p-2 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Export to CSV">
                    <Download size={20} />
                  </button>
                  <button onClick={() => setSelectedInvoice(null)} className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                    <X size={20} />
                  </button>
                </div>
              </div>
              
              <div className="p-6 overflow-y-auto">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Supplier</p>
                    <p className="font-bold text-gray-900">{selectedInvoice.supplier}</p>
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

                <h3 className="font-bold text-gray-900 mb-4">Parsed Products</h3>
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                        <th className="p-4">Product</th>
                        <th className="p-4 text-right">Quantity</th>
                        <th className="p-4">Confidence</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {selectedInvoice.items.map((item, i) => (
                        <tr key={i} className="hover:bg-gray-50/50">
                          <td className="p-4 font-medium text-gray-900">{item.productName}</td>
                          <td className="p-4 font-bold text-emerald-600 text-right">+{item.quantity} {item.unit}</td>
                          <td className="p-4">
                            <span className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-50 text-emerald-700 px-2 py-1 rounded border border-emerald-100">
                              {item.confidence}%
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
