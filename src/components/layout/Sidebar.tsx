/**
 * Sidebar Component
 * Slide-out navigation drawer
 */

import { useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  X,
  Home,
  Car,
  Clock,
  Wallet,
  User,
  Settings,
  HelpCircle,
  LogOut,
  Star,
  Gift,
  Shield,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

import { Avatar } from '@/components/common/Avatar'
import { Badge } from '@/components/common/Badge'
import { useAuthStore } from '@/store/authStore'
import { cn } from '@/utils/cn'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

interface NavItemProps {
  icon: React.ReactNode
  label: string
  href: string
  badge?: string
  isActive?: boolean
  onClick: () => void
}

function NavItem({ icon, label, href, badge, isActive, onClick }: NavItemProps) {
  const navigate = useNavigate()

  const handleClick = () => {
    navigate(href)
    onClick()
  }

  return (
    <button
      onClick={handleClick}
      className={cn(
        'flex w-full items-center gap-3 px-4 py-3 rounded-lg transition-colors',
        isActive
          ? 'bg-primary-50 text-primary-700'
          : 'text-gray-700 hover:bg-gray-100'
      )}
    >
      <span className={cn(isActive ? 'text-primary-600' : 'text-gray-500')}>{icon}</span>
      <span className="font-medium flex-1 text-left">{label}</span>
      {badge && (
        <Badge variant="primary" size="sm">
          {badge}
        </Badge>
      )}
    </button>
  )
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  // Close sidebar on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      // Prevent body scroll when sidebar is open
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
    onClose()
  }

  const isDriver = user?.role === 'DRIVER'

  const riderNavItems = [
    { icon: <Home className="h-5 w-5" />, label: 'Home', href: '/rider' },
    { icon: <Clock className="h-5 w-5" />, label: 'My Rides', href: '/rider/rides' },
    { icon: <Wallet className="h-5 w-5" />, label: 'Wallet', href: '/wallet' },
    { icon: <Star className="h-5 w-5" />, label: 'Saved Places', href: '/rider/places' },
    { icon: <Gift className="h-5 w-5" />, label: 'Promotions', href: '/promotions', badge: 'New' },
  ]

  const driverNavItems = [
    { icon: <Home className="h-5 w-5" />, label: 'Home', href: '/driver' },
    { icon: <Car className="h-5 w-5" />, label: 'My Trips', href: '/driver/trips' },
    { icon: <Wallet className="h-5 w-5" />, label: 'Earnings', href: '/driver/earnings' },
    { icon: <Star className="h-5 w-5" />, label: 'Ratings', href: '/driver/ratings' },
  ]

  const navItems = isDriver ? driverNavItems : riderNavItems

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/50"
            onClick={onClose}
          />

          {/* Sidebar */}
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-y-0 left-0 z-50 w-80 max-w-[85vw] bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <Avatar
                  size="lg"
                  name={user?.name}
                  src={user?.profileImageUrl || undefined}
                />
                <div>
                  <p className="font-semibold text-gray-900">{user?.name}</p>
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />
                    <span>4.9</span>
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-gray-100"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto p-4 space-y-1">
              {navItems.map((item) => (
                <NavItem
                  key={item.href}
                  icon={item.icon}
                  label={item.label}
                  href={item.href}
                  badge={'badge' in item ? (item.badge as string) : undefined}
                  isActive={location.pathname === item.href}
                  onClick={onClose}
                />
              ))}

              {/* Divider */}
              <div className="my-4 border-t border-gray-100" />

              {/* Common items */}
              <NavItem
                icon={<User className="h-5 w-5" />}
                label="Profile"
                href="/profile"
                isActive={location.pathname === '/profile'}
                onClick={onClose}
              />
              <NavItem
                icon={<Settings className="h-5 w-5" />}
                label="Settings"
                href="/settings"
                isActive={location.pathname === '/settings'}
                onClick={onClose}
              />
              <NavItem
                icon={<HelpCircle className="h-5 w-5" />}
                label="Help & Support"
                href="/help"
                isActive={location.pathname === '/help'}
                onClick={onClose}
              />

              {/* Driver verification status */}
              {isDriver && (
                <>
                  <div className="my-4 border-t border-gray-100" />
                  <div className="px-4 py-3 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Shield className="h-5 w-5 text-green-600" />
                      <span className="text-sm font-medium text-green-700">
                        Verified Driver
                      </span>
                    </div>
                  </div>
                </>
              )}
            </nav>

            {/* Footer */}
            <div className="p-4 border-t border-gray-100">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="h-5 w-5" />
                <span className="font-medium">Log Out</span>
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
