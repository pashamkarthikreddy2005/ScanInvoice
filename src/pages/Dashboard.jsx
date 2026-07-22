import { motion } from 'framer-motion';
import { useInventory } from '../context/InventoryContext';
import { useInvoices } from '../context/InvoiceContext';
import { Package, DollarSign, AlertTriangle, FileText, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Link } from 'react-router-dom';

const COLORS = ['#10b981', '#059669', '#34d399', '#6ee7b7', '#047857'];

export default function Dashboard() {
  const { inventory, getInventoryValue, getLowStockProducts } = useInventory();
  const { invoiceHistory, timeline } = useInvoices();

  const totalProducts = inventory.length;
  const totalValue = getInventoryValue();
  const lowStockCount = getLowStockProducts().length;
  const invoicesProcessed = invoiceHistory.length;

  // Prepare Chart Data
  const categoryData = inventory.reduce((acc, item) => {
    const existing = acc.find(x => x.name === item.category);
    if (existing) {
      existing.stock += item.stock;
    } else {
      acc.push({ name: item.category, stock: item.stock });
    }
    return acc;
  }, []);

  const pieData = categoryData.map(c => ({ name: c.name, value: c.stock }));

  const mockMonthlyPurchases = [
    { name: 'Jan', purchases: 12 },
    { name: 'Feb', purchases: 19 },
    { name: 'Mar', purchases: 15 },
    { name: 'Apr', purchases: 22 },
    { name: 'May', purchases: 28 },
    { name: 'Jun', purchases: invoicesProcessed + 10 },
  ];

  const statCards = [
    { title: 'Total Products', value: totalProducts, icon: Package, color: 'text-blue-600', bg: 'bg-blue-100' },
    { title: 'Inventory Value', value: `₹${totalValue.toLocaleString()}`, icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { title: 'Low Stock Items', value: lowStockCount, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-100' },
    { title: 'Invoices Processed', value: invoicesProcessed, icon: FileText, color: 'text-purple-600', bg: 'bg-purple-100' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Overview of your inventory and AI processing.</p>
        </div>
        <Link to="/scan" className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm flex items-center gap-2">
          Scan Invoice <ArrowRight size={16} />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              key={stat.title}
              className="bg-white p-6 rounded-2xl premium-shadow border border-gray-100"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color}`}>
                  <Icon size={24} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                  <h3 className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</h3>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-6 rounded-2xl premium-shadow border border-gray-100 lg:col-span-2"
        >
          <h3 className="font-semibold text-gray-900 mb-6">Inventory by Category</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dx={-10} />
                <RechartsTooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                />
                <Bar dataKey="stock" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-white p-6 rounded-2xl premium-shadow border border-gray-100"
        >
          <h3 className="font-semibold text-gray-900 mb-6">Stock Distribution</h3>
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
                <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="bg-white p-6 rounded-2xl premium-shadow border border-gray-100 lg:col-span-2"
        >
          <h3 className="font-semibold text-gray-900 mb-6">Monthly Purchases</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mockMonthlyPurchases}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dx={-10} />
                <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                <Line type="monotone" dataKey="purchases" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6 }}
          className="bg-white p-6 rounded-2xl premium-shadow border border-gray-100"
        >
          <h3 className="font-semibold text-gray-900 mb-6">Recent Activity</h3>
          <div className="space-y-6">
            {timeline.slice(0, 5).map((event, i) => (
              <div key={event.id} className="flex gap-4 relative">
                {i !== Math.min(timeline.length, 5) - 1 && (
                  <div className="absolute left-2.5 top-7 bottom-[-24px] w-[2px] bg-gray-100"></div>
                )}
                <div className="w-5 h-5 rounded-full bg-emerald-100 border-2 border-white flex items-center justify-center shrink-0 z-10 mt-0.5">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{event.title}</p>
                  <p className="text-xs text-gray-500 mt-1">{event.description}</p>
                  <p className="text-xs text-gray-400 mt-1">{new Date(event.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
