import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import useStore from './store/useStore'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import ConsentPage from './pages/ConsentPage'
import OnboardingPage from './pages/OnboardingPage'
import DriverDashboard from './pages/DriverDashboard'
import LoanRequestPage from './pages/LoanRequestPage'
import LoanStatusPage from './pages/LoanStatusPage'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'
import LoanAssessmentPage from './pages/LoanAssessmentPage'

function DriverGuard({ children }) {
  const { isLoggedIn, formCompleted } = useStore()
  if (!isLoggedIn) return <Navigate to="/login" replace />
  if (!formCompleted) return <Navigate to="/onboard" replace />
  return children
}

function AuthGuard({ children }) {
  const isLoggedIn = useStore((s) => s.isLoggedIn)
  return isLoggedIn ? children : <Navigate to="/login" replace />
}

function AdminGuard({ children }) {
  const isAdmin = useStore((s) => s.isAdmin)
  return isAdmin ? children : <Navigate to="/admin/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/consent"
          element={
            <AuthGuard>
              <ConsentPage />
            </AuthGuard>
          }
        />
        <Route
          path="/onboard"
          element={
            <AuthGuard>
              <OnboardingPage />
            </AuthGuard>
          }
        />
        <Route
          path="/dashboard"
          element={
            <DriverGuard>
              <DriverDashboard />
            </DriverGuard>
          }
        />
        <Route
          path="/loan/apply"
          element={
            <DriverGuard>
              <LoanRequestPage />
            </DriverGuard>
          }
        />
        <Route
          path="/loan/status"
          element={
            <DriverGuard>
              <LoanStatusPage />
            </DriverGuard>
          }
        />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin"
          element={
            <AdminGuard>
              <AdminDashboard />
            </AdminGuard>
          }
        />
        <Route
          path="/admin/loan/:id"
          element={
            <AdminGuard>
              <LoanAssessmentPage />
            </AdminGuard>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
