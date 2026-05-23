import { useState, useEffect } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout'
import { ThemeProvider } from './components/theme-provider'
import { PinLockPage } from './pages/PinLockPage'
import { DashboardPage } from './pages/DashboardPage'
import { CustomersPage } from './pages/CustomersPage'
import { SuppliersPage } from './pages/SuppliersPage'
import { InventoryPage } from './pages/InventoryPage'
import { TransactionsPage } from './pages/TransactionsPage'
import { InvoiceListPage } from './pages/InvoiceListPage'
import { InvoiceCreatePage } from './pages/InvoiceCreatePage'
import { CustomerLedgerPage } from './pages/CustomerLedgerPage'
import { InvoiceDetailPage } from './pages/InvoiceDetailPage'
import { ReportsPage } from './pages/ReportsPage'
import { SettingsPage } from './pages/SettingsPage'
import { AuditLogsPage } from './pages/AuditLogsPage'
import { RecycleBinPage } from './pages/RecycleBinPage'
import { Toaster } from './components/feedback/Toaster'
import { SearchModal } from './components/search/SearchModal'
import { SSDReconnectModal } from './components/modals/SSDReconnectModal';

export default function App() {
  const [unlocked, setUnlocked] = useState(false)
  const [isStorageDisconnected, setIsStorageDisconnected] = useState(false)

  useEffect(() => {
    const removeListener = window.api.onStorageStatus((status: any) => {
      setIsStorageDisconnected(status.disconnected);
    });
    return () => {
      removeListener();
    }
  }, [])

  if (!unlocked) {
    return (
      <ThemeProvider defaultTheme="system" storageKey="vyapaarvault-ui-theme">
        <PinLockPage onUnlock={() => setUnlocked(true)} />
      </ThemeProvider>
    )
  }

  return (
    <ThemeProvider defaultTheme="system" storageKey="vyapaarvault-ui-theme">
      <HashRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/parties" element={<CustomersPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/suppliers" element={<SuppliersPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/transactions" element={<TransactionsPage />} />
            <Route path="/invoices" element={<InvoiceListPage />} />
            <Route path="/invoices/new" element={<InvoiceCreatePage />} />
            <Route path="/invoice/:id" element={<InvoiceDetailPage  />} />
            <Route path="/party/:id" element={<CustomerLedgerPage  />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/audit-logs" element={<AuditLogsPage />} />
            <Route path="/recycle-bin" element={<RecycleBinPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <Toaster />
          <SearchModal />
          {isStorageDisconnected && <SSDReconnectModal />}
        </AppLayout>
      </HashRouter>
    </ThemeProvider>
  )
}
