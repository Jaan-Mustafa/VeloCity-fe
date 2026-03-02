import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/common/Button'
import { Card } from '@/components/common/Card'
import { Avatar } from '@/components/common/Avatar'
import { Badge } from '@/components/common/Badge'
import { LogOut, MapPin, Car, Wallet, Bell, History, Settings } from 'lucide-react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { authApi } from '@/api'

export function HomePage() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await authApi.logout()
    } catch {
      // Ignore logout API errors
    } finally {
      logout()
      toast.success('Logged out successfully')
      navigate('/login')
    }
  }

  const isDriver = user?.role === 'DRIVER'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-white">
              <Car className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold text-gray-900">VeloCity</span>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative rounded-full p-2 text-gray-500 hover:bg-gray-100">
              <Bell className="h-5 w-5" />
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-danger-500" />
            </button>
            <Avatar size="md" name={user?.name} src={user?.profileImageUrl || undefined} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8">
        {/* Welcome Card */}
        <Card className="mb-8 bg-gradient-to-r from-primary-600 to-primary-700 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-100">Welcome back,</p>
              <h2 className="text-2xl font-bold">{user?.name}</h2>
              <Badge
                variant={isDriver ? 'warning' : 'success'}
                className="mt-2 bg-white/20 text-white"
              >
                {isDriver ? 'Driver' : 'Rider'}
              </Badge>
            </div>
            <Avatar size="xl" name={user?.name} src={user?.profileImageUrl || undefined} />
          </div>
        </Card>

        {/* Quick Actions */}
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Quick Actions</h3>
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <QuickActionCard
            icon={<MapPin className="h-6 w-6" />}
            title={isDriver ? 'Go Online' : 'Book Ride'}
            description={isDriver ? 'Start accepting rides' : 'Request a ride now'}
            onClick={() => toast.success('Coming in Phase 3!')}
          />
          <QuickActionCard
            icon={<History className="h-6 w-6" />}
            title="History"
            description="View past rides"
            onClick={() => toast.success('Coming in Phase 4!')}
          />
          <QuickActionCard
            icon={<Wallet className="h-6 w-6" />}
            title="Wallet"
            description={isDriver ? 'View earnings' : 'Manage balance'}
            onClick={() => toast.success('Coming in Phase 4!')}
          />
          <QuickActionCard
            icon={<Settings className="h-6 w-6" />}
            title="Settings"
            description="Account settings"
            onClick={() => toast.success('Coming in Phase 4!')}
          />
        </div>

        {/* Phase 1 Complete Notice */}
        <Card className="border-2 border-dashed border-primary-300 bg-primary-50">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 text-primary-600">
              <Car className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Phase 1 Complete!</h3>
            <p className="mt-2 text-gray-600">
              Foundation is ready. Authentication, API client, components, and stores are set up.
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Next: Phase 2 (Auth refinement) → Phase 3 (Maps) → Phase 4 (Rider/Driver features)
            </p>
          </div>
        </Card>

        {/* Logout Button */}
        <div className="mt-8 text-center">
          <Button
            variant="outline"
            leftIcon={<LogOut className="h-4 w-4" />}
            onClick={handleLogout}
          >
            Sign Out
          </Button>
        </div>
      </main>
    </div>
  )
}

// Quick Action Card Component
function QuickActionCard({
  icon,
  title,
  description,
  onClick,
}: {
  icon: React.ReactNode
  title: string
  description: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-2 rounded-xl border border-gray-200 bg-white p-4 text-center transition-all hover:border-primary-300 hover:shadow-md"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary-600">
        {icon}
      </div>
      <span className="font-medium text-gray-900">{title}</span>
      <span className="text-xs text-gray-500">{description}</span>
    </button>
  )
}
