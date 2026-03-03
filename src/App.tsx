import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { LoadingScreen } from '@/components/common/Spinner'

// Auth Pages
import { LoginPage } from '@/pages/auth/Login'
import { RegisterPage } from '@/pages/auth/Register'
import { ForgotPasswordPage } from '@/pages/auth/ForgotPassword'

// Common Pages
import { ProfilePage } from '@/pages/common/Profile'
import { ChangePasswordPage } from '@/pages/common/ChangePassword'
import { SettingsPage } from '@/pages/common/Settings'

// Rider Pages
import { RiderHomePage, RideTrackingPage, RideHistoryPage, WalletPage } from '@/pages/rider'

// Driver Pages
import {
  DriverDashboardPage,
  DriverActiveRidePage,
  DriverRegisterPage,
  DriverEarningsPage,
  DriverTripsPage,
} from '@/pages/driver'

// Other Pages
import { NotFoundPage } from '@/pages/NotFound'

// Protected Route Component
function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuthStore()

  if (isLoading) {
    return <LoadingScreen message="Checking authentication..." />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

// Public Route Component (redirect if already authenticated)
function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, user } = useAuthStore()

  if (isLoading) {
    return <LoadingScreen message="Loading..." />
  }

  if (isAuthenticated) {
    // Redirect based on role
    const redirectPath = user?.role === 'DRIVER' ? '/driver' : '/rider'
    return <Navigate to={redirectPath} replace />
  }

  return <>{children}</>
}

function App() {
  const { isLoading, setLoading } = useAuthStore()

  // Initialize auth state
  useEffect(() => {
    // Give Zustand time to rehydrate from localStorage
    const timer = setTimeout(() => {
      setLoading(false)
    }, 100)

    return () => clearTimeout(timer)
  }, [setLoading])

  if (isLoading) {
    return <LoadingScreen message="Initializing VeloCity..." />
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <RegisterPage />
          </PublicRoute>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <PublicRoute>
            <ForgotPasswordPage />
          </PublicRoute>
        }
      />

      {/* Protected Routes - Common */}
      <Route
        path="/profile"
        element={
          <PrivateRoute>
            <ProfilePage />
          </PrivateRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <PrivateRoute>
            <SettingsPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/settings/password"
        element={
          <PrivateRoute>
            <ChangePasswordPage />
          </PrivateRoute>
        }
      />

      {/* Protected Routes - Rider */}
      <Route
        path="/rider"
        element={
          <PrivateRoute>
            <RiderHomePage />
          </PrivateRoute>
        }
      />
      <Route
        path="/rider/ride/:id"
        element={
          <PrivateRoute>
            <RideTrackingPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/rider/rides"
        element={
          <PrivateRoute>
            <RideHistoryPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/wallet"
        element={
          <PrivateRoute>
            <WalletPage />
          </PrivateRoute>
        }
      />

      {/* Protected Routes - Driver */}
      <Route
        path="/driver"
        element={
          <PrivateRoute>
            <DriverDashboardPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/driver/register"
        element={
          <PrivateRoute>
            <DriverRegisterPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/driver/ride/:id"
        element={
          <PrivateRoute>
            <DriverActiveRidePage />
          </PrivateRoute>
        }
      />
      <Route
        path="/driver/earnings"
        element={
          <PrivateRoute>
            <DriverEarningsPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/driver/trips"
        element={
          <PrivateRoute>
            <DriverTripsPage />
          </PrivateRoute>
        }
      />

      {/* Root redirect */}
      <Route path="/" element={<RootRedirect />} />

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

// Root redirect based on auth status and role
function RootRedirect() {
  const { isAuthenticated, user } = useAuthStore()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  const redirectPath = user?.role === 'DRIVER' ? '/driver' : '/rider'
  return <Navigate to={redirectPath} replace />
}

export default App
