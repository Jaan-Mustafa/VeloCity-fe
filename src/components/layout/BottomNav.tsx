/**
 * BottomNav Component
 * Bottom tab navigation for mobile
 */

import { useNavigate, useLocation } from 'react-router-dom'
import { Home, Clock, Wallet, User, Car, MapPin, Activity } from 'lucide-react'
import { motion } from 'framer-motion'

import { useAuthStore } from '@/store/authStore'
import { cn } from '@/utils/cn'

interface NavItemProps {
  icon: React.ReactNode
  label: string
  href: string
  isActive: boolean
  onClick: () => void
}

function NavItem({ icon, label, href, isActive, onClick }: NavItemProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex flex-col items-center justify-center flex-1 py-2 relative',
        isActive ? 'text-primary-600' : 'text-gray-500'
      )}
    >
      {isActive && (
        <motion.div
          layoutId="bottomNavIndicator"
          className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-1 bg-primary-600 rounded-full"
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        />
      )}
      <span className={cn('mb-1', isActive && 'text-primary-600')}>{icon}</span>
      <span className="text-xs font-medium">{label}</span>
    </button>
  )
}

interface BottomNavProps {
  className?: string
}

export function BottomNav({ className }: BottomNavProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuthStore()

  const isRider = user?.role === 'RIDER'
  const isDriver = user?.role === 'DRIVER'

  const riderNavItems = [
    { icon: <Home className="h-5 w-5" />, label: 'Home', href: '/rider' },
    { icon: <Clock className="h-5 w-5" />, label: 'Rides', href: '/rider/rides' },
    { icon: <Wallet className="h-5 w-5" />, label: 'Wallet', href: '/wallet' },
    { icon: <User className="h-5 w-5" />, label: 'Profile', href: '/profile' },
  ]

  const driverNavItems = [
    { icon: <Home className="h-5 w-5" />, label: 'Home', href: '/driver' },
    { icon: <Activity className="h-5 w-5" />, label: 'Activity', href: '/driver/trips' },
    { icon: <Wallet className="h-5 w-5" />, label: 'Earnings', href: '/driver/earnings' },
    { icon: <User className="h-5 w-5" />, label: 'Profile', href: '/profile' },
  ]

  const navItems = isDriver ? driverNavItems : riderNavItems

  const handleNavigate = (href: string) => {
    navigate(href)
  }

  // Check if current path matches nav item
  const isActive = (href: string) => {
    if (href === '/rider' || href === '/driver') {
      return location.pathname === href
    }
    return location.pathname.startsWith(href)
  }

  return (
    <nav
      className={cn(
        'fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 safe-area-bottom',
        className
      )}
    >
      <div className="flex items-center h-16">
        {navItems.map((item) => (
          <NavItem
            key={item.href}
            icon={item.icon}
            label={item.label}
            href={item.href}
            isActive={isActive(item.href)}
            onClick={() => handleNavigate(item.href)}
          />
        ))}
      </div>
    </nav>
  )
}
