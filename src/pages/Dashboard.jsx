import { motion } from 'framer-motion';
import { useInventory } from '../context/InventoryContext';
import { useInvoices } from '../context/InvoiceContext';
import { Package, DollarSign, AlertTriangle, FileText, ArrowRight, ShoppingCart, Tag, RotateCcw } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Link } from 'react-router-dom';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

export default function Dashboard() {
  const { inventory, getInventoryValue, getLowStockProducts } = useInventory();
  const { invoiceHistory, undoInvoice, timeline } = useInvoices();

  const totalProducts = inventory.length;
  const totalValue = getInventoryValue();
  const lowStockCount = getLowStockProducts().length;
  const purchaseCount = invoiceHistory.filter(inv => inv.scanType === 'purchase').length;
  const salesCount = invoiceHistory.filter(inv => inv.scanType === 'sales').length;

  // Prepare Chart Data safely
  const categoryData = inventory.reduce((acc, item) => {
    const catName = item.category || 'General';
    const existing = acc.find(x => x.name === catName);
    if (existing) {
      existing.stock += item.stock;
    } else {
      acc.push({ name: catName, stock: item.stock });
    }
    return acc;
  }, []);

  const pieData = categoryData.map(c => ({ name: c.name, value: c.stock }));

  const lastInvoice = invoiceHistory.length > 0 ? invoiceHistory[0] : null;

  const statCards = [
    { title: 'Total Products', value: totalProducts, icon: Package, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { title: 'Inventory Value', value: `₹${totalValue.toLocaleString()}`, icon: DollarSign, color: 'text-blue-600', bg: 'bg-blue-100' },
    { title: 'Purchase Invoices (Buy)', value: purchaseCount, icon: ShoppingCart, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { title: 'Sales Invoices (Sell)', value: salesCount, icon: Tag, color: 'text-indigo-600', bg: 'bg-indigo-100' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Real-time overview of your purchase & sales inventory.</p>
        </div>
        <div className="flex items-center gap-3">
          {lastInvoice && (
            <button
              onClick={() => undoInvoice()}
              className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 px-4 py-2 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2"
              title="Undo last scanned GST invoice"
            >
              <RotateCcw size={16} className="text-amber-600" />
              Undo Last Invoice
            </button>
          )}
          <Link to="/scan" className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl font-semibold transition-colors shadow-sm flex items-center gap-2 text-sm">
            Scan Invoice <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              key={stat.title}
              className="bg-white p-6 rounded-2xl premium-shadow border border-gray-100"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color}`}>
                  <Icon size={24} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{stat.title}</p>
                  <h3 className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</h3>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {inventory.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-gray-300 premium-shadow">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package size={32} />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Inventory Available</h3>
          <p className="text-gray-500 max-w-md mx-auto text-sm mb-6">
            Your inventory is currently empty (0 stock). Scan a Purchase GST Invoice to add your first stock items!
          </p>
          <Link to="/scan" className="inline-flex items-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-emerald-700 transition-colors shadow-sm">
            Scan First Purchase Invoice <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-6 rounded-2xl premium-shadow border border-gray-100 lg:col-span-2"
          >
            <h3 className="font-bold text-gray-900 mb-6">Stock Level by Category</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dx={-10} />
                  <RechartsTooltip
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                  />
                  <Bar dataKey="stock" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-white p-6 rounded-2xl premium-shadow border border-gray-100"
          >
            <h3 className="font-bold text-gray-900 mb-6">Category Share</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
