import { useInvoices } from '../context/InvoiceContext';
import { motion } from 'framer-motion';
import { Power, Database, CheckCircle, FileText, UploadCloud, Box, BrainCircuit } from 'lucide-react';

const iconMap = {
  'Power': Power,
  'Database': Database,
  'CheckCircle': CheckCircle,
  'FileText': FileText,
  'UploadCloud': UploadCloud,
  'Box': Box,
  'BrainCircuit': BrainCircuit
};

export default function Timeline() {
  const { timeline } = useInvoices();

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Activity Timeline</h1>
        <p className="text-gray-500 mt-1">Chronological view of all system events.</p>
      </div>

      <div className="bg-white rounded-3xl p-8 premium-shadow border border-gray-100 relative overflow-hidden">
        <div className="absolute left-12 top-12 bottom-12 w-0.5 bg-gray-100"></div>

        <div className="space-y-8 relative z-10">
          {timeline.map((event, idx) => {
            const Icon = iconMap[event.icon] || CheckCircle;
            
            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="flex gap-6 items-start"
              >
                <div className="w-10 h-10 rounded-xl bg-white border-2 border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 shadow-sm relative z-10">
                  <Icon size={18} />
                </div>
                
                <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100 flex-1 hover:border-emerald-200 transition-colors group">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-gray-900 group-hover:text-emerald-700 transition-colors">{event.title}</h3>
                    <span className="text-xs font-semibold text-gray-400 bg-white px-2 py-1 rounded-md border border-gray-100 shadow-sm">
                      {new Date(event.time).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed">{event.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
