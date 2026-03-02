/**
 * Settings Page
 * App settings and preferences
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Bell,
  Moon,
  Globe,
  Shield,
  HelpCircle,
  FileText,
  LogOut,
  ChevronRight,
  Smartphone,
  MapPin,
  CreditCard,
  User,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { Card } from '@/components/common/Card'
import { Modal } from '@/components/common/Modal'
import { Button } from '@/components/common/Button'

import { useAuthStore } from '@/store/authStore'
import { cn } from '@/utils/cn'

interface SettingItemProps {
  icon: React.ReactNode
  label: string
  description?: string
  onClick?: () => void
  rightElement?: React.ReactNode
  danger?: boolean
}

function SettingItem({ icon, label, description, onClick, rightElement, danger }: SettingItemProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-4 px-4 py-3 hover:bg-gray-50 transition-colors',
        danger && 'text-red-600'
      )}
    >
      <div className={cn('text-gray-500', danger && 'text-red-500')}>{icon}</div>
      <div className="flex-1 text-left">
        <p className={cn('font-medium', danger ? 'text-red-600' : 'text-gray-900')}>{label}</p>
        {description && <p className="text-sm text-gray-500">{description}</p>}
      </div>
      {rightElement || <ChevronRight className="h-5 w-5 text-gray-400" />}
    </button>
  )
}

function ToggleSwitch({ enabled, onChange }: { enabled: boolean; onChange: () => void }) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation()
        onChange()
      }}
      className={cn(
        'relative h-6 w-11 rounded-full transition-colors',
        enabled ? 'bg-primary-600' : 'bg-gray-300'
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
          enabled && 'translate-x-5'
        )}
      />
    </button>
  )
}

export function SettingsPage() {
  const navigate = useNavigate()
  const { logout, user } = useAuthStore()
  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  // Settings state (would be persisted in a real app)
  const [notifications, setNotifications] = useState(true)
  const [darkMode, setDarkMode] = useState(false)
  const [locationServices, setLocationServices] = useState(true)

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      logout()
      toast.success('Logged out successfully')
      navigate('/login', { replace: true })
    } catch (error) {
      toast.error('Failed to logout')
    } finally {
      setIsLoggingOut(false)
      setShowLogoutModal(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
        <div className="flex h-14 items-center gap-4 px-4">
          <button
            onClick={() => navigate(-1)}
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-gray-100"
          >
            <ArrowLeft className="h-5 w-5 text-gray-700" />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Settings</h1>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6 space-y-6">
        {/* Account */}
        <Card className="overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Account</h2>
          </div>
          <SettingItem
            icon={<User className="h-5 w-5" />}
            label="Profile"
            description="View and edit your profile"
            onClick={() => navigate('/profile')}
          />
          <SettingItem
            icon={<Shield className="h-5 w-5" />}
            label="Password & Security"
            description="Change password, manage security"
            onClick={() => navigate('/settings/password')}
          />
          <SettingItem
            icon={<CreditCard className="h-5 w-5" />}
            label="Payment Methods"
            description="Manage your payment options"
            onClick={() => navigate('/payment/methods')}
          />
        </Card>

        {/* Preferences */}
        <Card className="overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Preferences</h2>
          </div>
          <SettingItem
            icon={<Bell className="h-5 w-5" />}
            label="Notifications"
            description={notifications ? 'Enabled' : 'Disabled'}
            rightElement={
              <ToggleSwitch enabled={notifications} onChange={() => setNotifications(!notifications)} />
            }
          />
          <SettingItem
            icon={<Moon className="h-5 w-5" />}
            label="Dark Mode"
            description={darkMode ? 'On' : 'Off'}
            rightElement={
              <ToggleSwitch enabled={darkMode} onChange={() => setDarkMode(!darkMode)} />
            }
          />
          <SettingItem
            icon={<MapPin className="h-5 w-5" />}
            label="Location Services"
            description={locationServices ? 'Enabled' : 'Disabled'}
            rightElement={
              <ToggleSwitch
                enabled={locationServices}
                onChange={() => setLocationServices(!locationServices)}
              />
            }
          />
          <SettingItem
            icon={<Globe className="h-5 w-5" />}
            label="Language"
            description="English"
            onClick={() => toast('Language settings coming soon')}
          />
        </Card>

        {/* Support */}
        <Card className="overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Support</h2>
          </div>
          <SettingItem
            icon={<HelpCircle className="h-5 w-5" />}
            label="Help Center"
            description="FAQs and support"
            onClick={() => toast('Help center coming soon')}
          />
          <SettingItem
            icon={<FileText className="h-5 w-5" />}
            label="Terms of Service"
            onClick={() => toast('Terms of service coming soon')}
          />
          <SettingItem
            icon={<Shield className="h-5 w-5" />}
            label="Privacy Policy"
            onClick={() => toast('Privacy policy coming soon')}
          />
        </Card>

        {/* App Info */}
        <Card className="overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">About</h2>
          </div>
          <SettingItem
            icon={<Smartphone className="h-5 w-5" />}
            label="App Version"
            rightElement={<span className="text-sm text-gray-500">1.0.0</span>}
          />
        </Card>

        {/* Logout */}
        <Card className="overflow-hidden">
          <SettingItem
            icon={<LogOut className="h-5 w-5" />}
            label="Log Out"
            onClick={() => setShowLogoutModal(true)}
            danger
            rightElement={null}
          />
        </Card>

        {/* Account info footer */}
        <div className="text-center text-sm text-gray-500">
          <p>Logged in as {user?.email}</p>
        </div>
      </main>

      {/* Logout confirmation modal */}
      <Modal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        title="Log Out"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-600">Are you sure you want to log out of your account?</p>
          <div className="flex gap-3">
            <Button
              variant="outline"
              fullWidth
              onClick={() => setShowLogoutModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              fullWidth
              isLoading={isLoggingOut}
              onClick={handleLogout}
            >
              Log Out
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
