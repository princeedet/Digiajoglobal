import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { AppShell } from './components/dashboard/AppShell'
import { Home } from './pages/Home'
import { DoubleUp } from './pages/DoubleUp'
import { DigiMart } from './pages/DigiMart'
import { About } from './pages/About'
import { FAQs } from './pages/FAQs'
import { Contact } from './pages/Contact'
import { Register } from './pages/Register'
import { Login } from './pages/Login'
import { Verify } from './pages/Verify'
import { DigiRide } from './pages/DigiRide'
import { Legal } from './pages/Legal'
import { NotFound } from './pages/NotFound'
import { MemberDashboard } from './pages/dashboard/MemberDashboard'
import { PaymentHistory } from './pages/dashboard/PaymentHistory'
import { SavingsHistory } from './pages/dashboard/SavingsHistory'
import { Referrals } from './pages/dashboard/Referrals'
import { MemberNotifications } from './pages/dashboard/MemberNotifications'
import { MemberSettings } from './pages/dashboard/MemberSettings'
import { AdminDashboard } from './pages/dashboard/AdminDashboard'
import { AdminUsers } from './pages/dashboard/AdminUsers'
import { AdminPayments } from './pages/dashboard/AdminPayments'
import { AdminPayouts } from './pages/dashboard/AdminPayouts'
import { AdminNotifications } from './pages/dashboard/AdminNotifications'
import { AdminSettings } from './pages/dashboard/AdminSettings'
import { AdminReferrals } from './pages/dashboard/AdminReferrals'
import { StaffManagement } from './pages/admin/StaffManagement'
import { getCurrentUser } from './lib/persistence'

// Route protector for admin pages
function AdminRoute({ children, pageId }: { children: React.ReactNode, pageId: string }) {
  const currentUser = getCurrentUser()
  if (!currentUser) return <Navigate to="/login" replace />
  
  if (currentUser.role === 'admin') {
    if (currentUser.adminRole === 'support') {
      const perms = currentUser.permissions || []
      if (pageId !== 'dashboard' && !perms.includes(pageId)) {
        return (
          <div className="flex h-64 flex-col items-center justify-center text-center">
            <h2 className="font-display text-2xl font-bold text-gray-900">Access Denied</h2>
            <p className="mt-2 text-gray-500">You do not have permission to view this page.</p>
          </div>
        )
      }
    }
  }
  return <>{children}</>
}

// ── One-time migration: redirect old hash URLs to clean URLs ──────────────────
if (typeof window !== 'undefined' && window.location.hash && window.location.hash.startsWith('#/')) {
  const cleanPath = window.location.hash.substring(1)
  window.history.replaceState(null, '', cleanPath)
}

const DATA_VERSION = 'v2'
if (localStorage.getItem('digiajo_data_version') !== DATA_VERSION) {
  // clearSeedData()
  localStorage.setItem('digiajo_data_version', DATA_VERSION)
}
class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; errorMessage: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, errorMessage: '' }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMessage: error?.message || 'Unexpected application error' }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#f6f8f6] p-6 text-center">
          <div className="max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
            <h2 className="font-display text-xl font-bold text-gray-900">Unable to load this page</h2>
            <p className="mt-2 text-sm text-gray-500">
              A temporary display error occurred. Reloading the page usually resolves it immediately.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-dark transition"
            >
              Reload Page
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/double-up" element={<DoubleUp />} />
          <Route path="/digimart" element={<DigiMart />} />
          <Route path="/about" element={<About />} />
          <Route path="/faqs" element={<FAQs />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify" element={<Verify />} />
          <Route path="/digiride" element={<DigiRide />} />
          <Route path="/legal/terms" element={<Legal type="terms" />} />
          <Route path="/legal/privacy" element={<Legal type="privacy" />} />
        </Route>

        <Route path="/login" element={<Login />} />
        <Route element={<AppShell role="member" />}>
          <Route path="/user" element={<MemberDashboard />} />
          <Route path="/user/dashboard" element={<MemberDashboard />} />
          <Route path="/user/payments" element={<PaymentHistory />} />
          <Route path="/user/savings" element={<SavingsHistory />} />
          <Route path="/user/referrals" element={<Referrals />} />
          <Route path="/user/notifications" element={<MemberNotifications />} />
          <Route path="/user/settings" element={<MemberSettings />} />
          <Route path="/dashboard" element={<Navigate to="/user" replace />} />
          <Route path="/dashboard/payments" element={<Navigate to="/user/payments" replace />} />
          <Route path="/dashboard/savings" element={<Navigate to="/user/savings" replace />} />
          <Route path="/dashboard/referrals" element={<Navigate to="/user/referrals" replace />} />
          <Route path="/dashboard/notifications" element={<Navigate to="/user/notifications" replace />} />
          <Route path="/dashboard/settings" element={<Navigate to="/user/settings" replace />} />
        </Route>
        <Route element={<AppShell role="admin" />}>
          <Route path="/admin" element={<AdminRoute pageId="dashboard"><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/users" element={<AdminRoute pageId="members"><AdminUsers /></AdminRoute>} />
          <Route path="/admin/payments" element={<AdminRoute pageId="payments"><AdminPayments /></AdminRoute>} />
          <Route path="/admin/payouts" element={<AdminRoute pageId="payouts"><AdminPayouts /></AdminRoute>} />
          <Route path="/admin/referrals" element={<AdminRoute pageId="referrals"><AdminReferrals /></AdminRoute>} />
          <Route path="/admin/notifications" element={<AdminRoute pageId="notifications"><AdminNotifications /></AdminRoute>} />
          <Route path="/admin/settings" element={<AdminSettings />} />
          <Route path="/admin/staff" element={<AdminRoute pageId="staff"><StaffManagement /></AdminRoute>} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
    </AppErrorBoundary>
  )
}
