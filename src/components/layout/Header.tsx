/**
 * Header Component
 * Top navigation bar for the app
 */

import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Menu, Bell, Search, ArrowLeft, X } from 'lucide-react'

import { Avatar } from '@/components/common/Avatar'
import { useAuthStore } from '@/store/authStore'
import { cn } from '@/utils/cn'

interface HeaderProps {
  title?: string
  showBack?: boolean
  showMenu?: boolean
  showSearch?: boolean
  showNotifications?: boolean
  showAvatar?: boolean
  onMenuClick?: () => void
  onSearchClick?: () => void
  transparent?: boolean
  className?: string
}

export function Header({
  title,
  showBack = false,
  showMenu = false,
  showSearch = false,
  showNotifications = true,
  showAvatar = true,
  onMenuClick,
  onSearchClick,
  transparent = false,
  className,
}: HeaderProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuthStore()
  const [notificationCount] = useState(2) // Would come from a store/API

  const handleBack = () => {
    navigate(-1)
  }

  const handleAvatarClick = () => {
    navigate('/profile')
  }

  const handleNotificationsClick = () => {
    navigate('/notifications')
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-20 px-4',
        transparent
          ? 'bg-transparent'
          : 'bg-white border-b border-gray-200',
        className
      )}
    >
      <div className="flex h-14 items-center justify-between">
        {/* Left side */}
        <div className="flex items-center gap-3">
          {showBack && (
            <button
              onClick={handleBack}
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-full',
                transparent
                  ? 'bg-white shadow-md hover:bg-gray-50'
                  : 'hover:bg-gray-100'
              )}
            >
              <ArrowLeft className="h-5 w-5 text-gray-700" />
            </button>
          )}
          {showMenu && (
            <button
              onClick={onMenuClick}
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-full',
                transparent
                  ? 'bg-white shadow-md hover:bg-gray-50'
                  : 'hover:bg-gray-100'
              )}
            >
              <Menu className="h-5 w-5 text-gray-700" />
            </button>
          )}
          {title && (
            <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
          )}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {showSearch && (
            <button
              onClick={onSearchClick}
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-full',
                transparent
                  ? 'bg-white shadow-md hover:bg-gray-50'
                  : 'hover:bg-gray-100'
              )}
            >
              <Search className="h-5 w-5 text-gray-700" />
            </button>
          )}

          {showNotifications && (
            <button
              onClick={handleNotificationsClick}
              className={cn(
                'relative flex h-10 w-10 items-center justify-center rounded-full',
                transparent
                  ? 'bg-white shadow-md hover:bg-gray-50'
                  : 'hover:bg-gray-100'
              )}
            >
              <Bell className="h-5 w-5 text-gray-700" />
              {notificationCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                  {notificationCount > 9 ? '9+' : notificationCount}
                </span>
              )}
            </button>
          )}

          {showAvatar && user && (
            <button onClick={handleAvatarClick}>
              <Avatar
                size="md"
                name={user.name}
                src={user.profileImageUrl || undefined}
                className={cn(transparent && 'ring-2 ring-white shadow-md')}
              />
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
