import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { UIProvider } from './context/UIContext';
import { InventoryProvider } from './context/InventoryContext';
import { InvoiceProvider } from './context/InvoiceContext';
import { MainLayout } from './components/layout/MainLayout';

// Lazy loading pages can be done, but for now we import normally to quickly scaffold
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import ScanInvoice from './pages/ScanInvoice';
import InvoiceHistory from './pages/InvoiceHistory';
import AIAssistant from './pages/AIAssistant';
import AuditLogs from './pages/AuditLogs';
import Settings from './pages/Settings';

function App() {
  return (
    <UIProvider>
      <InvoiceProvider>
        <InventoryProvider>
          <Router>
            <MainLayout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/inventory" element={<Inventory />} />
                <Route path="/scan" element={<ScanInvoice />} />
                <Route path="/history" element={<InvoiceHistory />} />
                <Route path="/chat" element={<AIAssistant />} />
                <Route path="/audit" element={<AuditLogs />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </MainLayout>
          </Router>
        </InventoryProvider>
      </InvoiceProvider>
    </UIProvider>
  );
}

export default App;
