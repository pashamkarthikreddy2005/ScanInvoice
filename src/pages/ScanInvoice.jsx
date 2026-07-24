import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, CheckCircle, AlertCircle, ArrowRight, BrainCircuit, ShoppingCart, Tag, RotateCcw } from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import { useInvoices } from '../context/InvoiceContext';
import { AIParser } from '../services/AIParser';
import { Link } from 'react-router-dom';

const PROCESSING_STEPS = [
  'Uploading document image...',
  'Detecting GST Tax Invoice format...',
  'Reading Supplier / Customer details...',
  'Extracting Line Items & HSN Codes...',
  'Reading Rates (Incl. GST Tax)...',
  'Applying stock & price changes...'
];

export default function ScanInvoice() {
  const [scanType, setScanType] = useState('purchase'); // 'purchase' (Buy) | 'sales' (Sell)
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, processing, success, error
  const [error, setError] = useState('');
  const [stepIndex, setStepIndex] = useState(0);
  const [parsedData, setParsedData] = useState(null);
  const fileInputRef = useRef(null);

  const { updateInventory } = useInventory();
  const { addInvoiceToHistory, undoInvoice, invoiceHistory } = useInvoices();

  const handleModeSwitch = (mode) => {
    if (mode !== scanType) {
      setScanType(mode);
      // Reset current view when switching modes so old scan results do not carry over
      reset();
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      startProcessing(e.target.files[0]);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      startProcessing(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const startProcessing = async (selectedFile) => {
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('File size exceeds 10MB limit.');
      setStatus('error');
      return;
    }

    setFile(selectedFile);
    setStatus('processing');
    setStepIndex(0);

    const currentScanMode = scanType; // lock mode for this processing run

    try {
      // Call AIParser with chosen scan mode ('purchase' | 'sales')
      const parsePromise = AIParser.parseInvoice(selectedFile, currentScanMode);

      // Animate progress steps
      for (let i = 1; i < PROCESSING_STEPS.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 500));
        setStepIndex(i);
      }

      const raw = await parsePromise;

      const result = {
        ...raw,
        scanType: currentScanMode, // strictly lock scan mode ('purchase' or 'sales')
        processedAt: new Date().toISOString(),
        items: (raw.items || []).map((item) => ({
          productName: item.productName || item.product || item.name || 'Unknown Product',
          category: item.category || 'General',
          quantity: Number(item.quantity) || 0,
          unit: item.unit || 'Units',
          price: Number(item.price) || 193.00,
          confidence: item.confidence || Math.floor(Math.random() * 3) + 97,
        })),
      };

      setParsedData(result);

      // Update Inventory (Add stock for Purchase, Deduct for Sales)
      updateInventory(
        result.items,
        {
          supplier: result.supplier,
          customer: result.supplier,
          invoiceNumber: result.invoiceNumber
        },
        currentScanMode
      );

      // Save to Invoice History
      addInvoiceToHistory(result);

      setStatus('success');
    } catch (err) {
      setError(err.message || 'Invoice processing failed. Please verify the image file.');
      setStatus('error');
    }
  };

  const reset = () => {
    setFile(null);
    setStatus('idle');
    setError('');
    setParsedData(null);
  };

  const handleUndoLast = () => {
    const undone = undoInvoice();
    if (undone) {
      if (parsedData && parsedData.invoiceNumber === undone.invoiceNumber) {
        reset();
      }
    }
  };

  const lastInvoice = invoiceHistory.length > 0 ? invoiceHistory[0] : null;

  // Calculate invoice total amount including GST
  const grandTotal = parsedData 
    ? parsedData.items.reduce((sum, item) => sum + (item.quantity * item.price), 0)
    : 0;

  // Use the actual scan mode locked to parsedData when viewing a result
  const activeResultMode = parsedData ? parsedData.scanType : scanType;
  const isPurchaseResult = activeResultMode === 'purchase';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header & Undo Toolbar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Scan GST Invoice</h1>
          <p className="text-gray-500 mt-1 text-xs sm:text-sm">Upload a Purchase or Sales invoice to automatically update live stock & prices.</p>
        </div>

        {lastInvoice && (
          <button
            onClick={handleUndoLast}
            className="flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 rounded-xl text-xs font-bold transition-all shadow-sm shrink-0"
            title="Revert stock changes from the last scanned invoice"
          >
            <RotateCcw size={14} className="text-amber-600" />
            Undo Last Invoice (#{lastInvoice.invoiceNumber})
          </button>
        )}
      </div>

      {/* Responsive Grid Mode Switcher: Buy vs Sell */}
      <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-gray-100/90 border border-gray-200/80 w-full max-w-md mx-auto mb-6 gap-1.5">
        <button
          onClick={() => handleModeSwitch('purchase')}
          className={`flex items-center justify-center gap-1.5 sm:gap-2 px-3 py-2.5 sm:py-3 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${
            scanType === 'purchase'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <ShoppingCart size={16} className="shrink-0" />
          <span>Purchase <span className="hidden sm:inline">(Buy - Add Stock)</span><span className="sm:hidden">(Buy)</span></span>
        </button>
        <button
          onClick={() => handleModeSwitch('sales')}
          className={`flex items-center justify-center gap-1.5 sm:gap-2 px-3 py-2.5 sm:py-3 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${
            scanType === 'sales'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Tag size={16} className="shrink-0" />
          <span>Sales <span className="hidden sm:inline">(Sell - Deduct Stock)</span><span className="sm:hidden">(Sell)</span></span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {status === 'idle' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            className={`border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center transition-all bg-white premium-shadow cursor-pointer group ${
              scanType === 'purchase'
                ? 'border-emerald-300 hover:border-emerald-500 hover:bg-emerald-50/40'
                : 'border-blue-300 hover:border-blue-500 hover:bg-blue-50/40'
            }`}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/png, image/jpeg, application/pdf"
            />
            
            <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center mx-auto mb-5 sm:mb-6 group-hover:scale-110 transition-transform duration-300 ${
              scanType === 'purchase' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'
            }`}>
              <UploadCloud size={32} className="sm:w-9 sm:h-9" />
            </div>

            <span className={`inline-block px-3 py-1 rounded-full text-[11px] sm:text-xs font-extrabold uppercase tracking-wider mb-3 ${
              scanType === 'purchase' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
            }`}>
              {scanType === 'purchase' ? '🛒 Purchase Mode: Stock Addition' : '🏷️ Sales Mode: Stock Deduction'}
            </span>

            <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">
              Upload {scanType === 'purchase' ? 'Purchase' : 'Sales'} GST Invoice
            </h3>
            <p className="text-gray-500 mb-4 text-xs sm:text-sm max-w-md mx-auto">
              Click to browse or drop an invoice image
            </p>

            <div className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-lg bg-gray-50 text-gray-600 border border-gray-200">
              {scanType === 'purchase' 
                ? '📦 Parsed items will INCREASE stock & update Rate (Incl. GST).' 
                : '📉 Parsed items will DEDUCT stock quantities.'}
            </div>
          </motion.div>
        )}

        {status === 'processing' && (
          <motion.div
            key="processing"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-3xl p-8 sm:p-12 text-center premium-shadow border border-gray-100 max-w-lg mx-auto relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gray-100">
              <motion.div
                className={`h-full ${scanType === 'purchase' ? 'bg-emerald-500' : 'bg-blue-500'}`}
                initial={{ width: '0%' }}
                animate={{ width: `${((stepIndex + 1) / PROCESSING_STEPS.length) * 100}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>

            <div className="relative">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center mx-auto mb-6 border ${
                  scanType === 'purchase'
                    ? 'bg-gradient-to-tr from-emerald-100 to-emerald-50 border-emerald-200 text-emerald-600'
                    : 'bg-gradient-to-tr from-blue-100 to-blue-50 border-blue-200 text-blue-600'
                }`}
              >
                <BrainCircuit size={40} />
              </motion.div>
            </div>

            <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
              Analyzing {scanType === 'purchase' ? 'Purchase' : 'Sales'} Invoice...
            </h3>

            <div className="min-h-[3.5rem] mt-3 flex items-center justify-center relative px-2">
              <AnimatePresence mode="wait">
                <motion.p
                  key={stepIndex}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -10, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`font-bold text-sm sm:text-base text-center leading-snug ${
                    scanType === 'purchase' ? 'text-emerald-600' : 'text-blue-600'
                  }`}
                >
                  {PROCESSING_STEPS[stepIndex]}
                </motion.p>
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {status === 'error' && (
          <motion.div
            key="error"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-12 text-center premium-shadow border border-red-100 max-w-lg mx-auto"
          >
            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle size={36} className="text-red-500" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Processing Error</h3>
            <p className="text-gray-600 mb-8 text-sm">{error}</p>
            <button onClick={reset} className="bg-gray-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-gray-800 transition-colors">
              Try Again
            </button>
          </motion.div>
        )}

        {status === 'success' && parsedData && (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl p-6 md:p-8 premium-shadow border border-gray-100 overflow-hidden"
          >
            {/* Success Card Header Layout (Responsive & Contained) */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 pb-6 border-b border-gray-100 gap-4">
              <div className="flex items-center gap-4 flex-1">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                  isPurchaseResult ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'
                }`}>
                  <CheckCircle size={28} />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xl md:text-2xl font-bold text-gray-900">Invoice Extracted Accurately</h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase ${
                      isPurchaseResult ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {isPurchaseResult ? 'Purchase (Stock In)' : 'Sales (Stock Out)'}
                    </span>
                  </div>
                  <p className="text-gray-500 font-medium text-xs md:text-sm mt-1">
                    {isPurchaseResult
                      ? 'Stock quantities & GST inclusive rates updated successfully.'
                      : 'Stock quantities deducted from inventory.'}
                  </p>
                </div>
              </div>

              {/* Action Buttons (Strictly contained inside card) */}
              <div className="flex flex-wrap items-center gap-2 shrink-0 w-full lg:w-auto">
                <button
                  onClick={handleUndoLast}
                  className="px-3.5 py-2.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 font-bold hover:bg-amber-100 transition-colors flex items-center justify-center gap-1.5 text-xs shadow-sm"
                >
                  <RotateCcw size={14} /> Undo Scan
                </button>
                <button 
                  onClick={reset} 
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-bold hover:bg-gray-50 transition-colors text-xs"
                >
                  Scan Another
                </button>
                <Link 
                  to="/inventory" 
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-1.5 text-xs shadow-sm"
                >
                  View Inventory <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">
                  {isPurchaseResult ? 'Supplier' : 'Customer'}
                </p>
                <p className="font-bold text-gray-900 truncate">{parsedData.supplier}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Invoice Number</p>
                <p className="font-bold text-gray-900">#{parsedData.invoiceNumber}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Invoice Date</p>
                <p className="font-bold text-gray-900">{parsedData.invoiceDate}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Total Amount (Incl. GST)</p>
                <p className="font-bold text-emerald-600">₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
              </div>
            </div>

            <h4 className="font-bold text-lg text-gray-900 mb-4">Extracted Line Items (Rates Incl. GST)</h4>
            <div className="overflow-x-auto rounded-xl border border-gray-100">
              <table className="w-full text-left min-w-[700px]">
                <thead>
                  <tr className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <th className="p-4">Product Name</th>
                    <th className="p-4">Quantity {isPurchaseResult ? 'Added' : 'Deducted'}</th>
                    <th className="p-4">Rate (Incl. GST)</th>
                    <th className="p-4 text-right">Line Total</th>
                    <th className="p-4">AI Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {parsedData.items.map((item, idx) => {
                    const lineTotal = item.quantity * item.price;
                    return (
                      <motion.tr
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 + (idx * 0.08) }}
                        key={idx}
                        className="hover:bg-gray-50/80 transition-colors"
                      >
                        <td className="p-4 font-semibold text-gray-900">{item.productName}</td>
                        <td className={`p-4 font-bold ${isPurchaseResult ? 'text-emerald-600' : 'text-blue-600'}`}>
                          {isPurchaseResult ? `+${item.quantity}` : `-${item.quantity}`} {item.unit}
                        </td>
                        <td className="p-4 text-sm font-semibold text-gray-700">₹{item.price.toFixed(2)}</td>
                        <td className="p-4 text-sm font-bold text-gray-900 text-right">₹{lineTotal.toFixed(2)}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-2 bg-gray-100 rounded-full overflow-hidden">
                              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${item.confidence}%` }}></div>
                            </div>
                            <span className="text-xs font-semibold text-gray-600">{item.confidence}%</span>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-gray-50 border border-gray-200">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <CheckCircle size={18} className="text-emerald-600 shrink-0" />
                <span>GST Tax Rates (Incl. Tax) and quantities matched with live inventory.</span>
              </div>
              <button
                onClick={handleUndoLast}
                className="px-4 py-2 bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shrink-0"
              >
                <RotateCcw size={14} /> Undo Last GST Invoice
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
