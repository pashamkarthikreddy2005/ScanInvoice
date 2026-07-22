import { useUI } from '../context/UIContext';
import { useInventory } from '../context/InventoryContext';
import { useInvoices } from '../context/InvoiceContext';
import { Settings as SettingsIcon, Database, Server, BrainCircuit, RefreshCw, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function Settings() {
  const { isDemoMode, setIsDemoMode } = useUI();
  const { resetInventory } = useInventory();
  const { resetInvoices } = useInvoices();

  const handleReset = () => {
    if (confirm('Are you sure you want to reset the demo? All processed invoices and inventory updates will be cleared.')) {
      resetInventory();
      resetInvoices();
      alert('Demo has been successfully reset to initial state.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <SettingsIcon className="text-gray-400" /> System Settings
        </h1>
        <p className="text-gray-500 mt-1">Configure scanInvoice platform and integrations.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 premium-shadow">
          <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-6">
            <BrainCircuit className="text-emerald-600" size={20} /> AI Configuration
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-4 border-b border-gray-50">
              <div>
                <p className="font-medium text-gray-900">AI Provider</p>
                <p className="text-sm text-gray-500">Current AI vision engine</p>
              </div>
              <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-semibold">Mock AI (Demo)</span>
            </div>
            <div className="flex justify-between items-center pb-4 border-b border-gray-50">
              <div>
                <p className="font-medium text-gray-900">Confidence Threshold</p>
                <p className="text-sm text-gray-500">Minimum score for auto-update</p>
              </div>
              <span className="text-gray-900 font-semibold">90%</span>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium text-gray-900">Future Integrations</p>
                <p className="text-sm text-gray-500">Supported commercial models</p>
              </div>
              <span className="text-emerald-600 text-sm font-medium">Gemini, GPT-4V, Claude</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 premium-shadow">
          <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-6">
            <Server className="text-blue-600" size={20} /> Infrastructure
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-4 border-b border-gray-50">
              <div>
                <p className="font-medium text-gray-900">Database</p>
                <p className="text-sm text-gray-500">Primary storage engine</p>
              </div>
              <span className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-xs font-semibold">Disabled</span>
            </div>
            <div className="flex justify-between items-center pb-4 border-b border-gray-50">
              <div>
                <p className="font-medium text-gray-900">Backend API</p>
                <p className="text-sm text-gray-500">Server connection</p>
              </div>
              <span className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-xs font-semibold border border-red-100">Not Connected</span>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium text-gray-900">Environment</p>
                <p className="text-sm text-gray-500">Current deployment</p>
              </div>
              <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold border border-blue-100">Static Demo (v1.0)</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 premium-shadow md:col-span-2">
          <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-6">
            <ShieldCheck className="text-emerald-600" size={20} /> Demo Management
          </h3>
          <div className="bg-orange-50 border border-orange-200 rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center shrink-0 text-orange-600">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Reset Application State</h4>
                <p className="text-sm text-gray-700 mt-1">This will permanently delete all processed invoices, clear audit logs, and restore inventory to the initial predefined state. This action cannot be undone.</p>
              </div>
            </div>
            <button 
              onClick={handleReset}
              className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-2.5 rounded-xl font-medium transition-colors whitespace-nowrap flex items-center gap-2 shadow-sm"
            >
              <RefreshCw size={16} /> Reset Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
