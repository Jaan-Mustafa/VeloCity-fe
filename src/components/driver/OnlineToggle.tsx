/**
 * OnlineToggle Component
 * Toggle driver online/offline status
 */

import { useState } from 'react'
import { Power, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

import { cn } from '@/utils/cn'

interface OnlineToggleProps {
  isOnline: boolean
  onToggle: (isOnline: boolean) => Promise<void>
  disabled?: boolean
  className?: string
  compact?: boolean
}

export function OnlineToggle({
  isOnline,
  onToggle,
  disabled = false,
  className,
  compact = false,
}: OnlineToggleProps) {
  // Use compact version if compact prop is true
  if (compact) {
    return (
      <OnlineToggleCompact
        isOnline={isOnline}
        onToggle={onToggle}
        disabled={disabled}
        className={className}
      />
    )
  }
  const [isLoading, setIsLoading] = useState(false)

  const handleToggle = async () => {
    if (disabled || isLoading) return

    setIsLoading(true)
    try {
      await onToggle(!isOnline)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <button
      onClick={handleToggle}
      disabled={disabled || isLoading}
      className={cn(
        'relative flex items-center gap-3 px-6 py-4 rounded-2xl transition-all duration-300',
        'shadow-lg active:scale-95',
        isOnline
          ? 'bg-gradient-to-r from-green-500 to-green-600 text-white'
          : 'bg-white text-gray-700 border border-gray-200',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      {/* Pulse animation when online */}
      {isOnline && !isLoading && (
        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-300 opacity-75" />
          <span className="relative inline-flex rounded-full h-4 w-4 bg-green-400" />
        </span>
      )}

      {/* Icon */}
      <div
        className={cn(
          'flex h-12 w-12 items-center justify-center rounded-xl transition-colors',
          isOnline ? 'bg-white/20' : 'bg-gray-100'
        )}
      >
        {isLoading ? (
          <Loader2 className={cn('h-6 w-6 animate-spin', isOnline ? 'text-white' : 'text-gray-600')} />
        ) : (
          <Power className={cn('h-6 w-6', isOnline ? 'text-white' : 'text-gray-600')} />
        )}
      </div>

      {/* Text */}
      <div className="text-left">
        <p className={cn('text-lg font-semibold', isOnline ? 'text-white' : 'text-gray-900')}>
          {isLoading ? 'Updating...' : isOnline ? 'Online' : 'Offline'}
        </p>
        <p className={cn('text-sm', isOnline ? 'text-green-100' : 'text-gray-500')}>
          {isOnline ? 'Accepting ride requests' : 'Tap to go online'}
        </p>
      </div>
    </button>
  )
}

/**
 * Compact version for header/navbar
 */
export function OnlineToggleCompact({
  isOnline,
  onToggle,
  disabled = false,
  className,
}: OnlineToggleProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleToggle = async () => {
    if (disabled || isLoading) return

    setIsLoading(true)
    try {
      await onToggle(!isOnline)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <button
      onClick={handleToggle}
      disabled={disabled || isLoading}
      className={cn(
        'relative flex items-center gap-2 px-4 py-2 rounded-full transition-all',
        isOnline
          ? 'bg-green-500 text-white'
          : 'bg-gray-200 text-gray-700',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <>
          <span
            className={cn(
              'h-2 w-2 rounded-full',
              isOnline ? 'bg-white animate-pulse' : 'bg-gray-500'
            )}
          />
          <span className="text-sm font-medium">
            {isOnline ? 'Online' : 'Offline'}
          </span>
        </>
      )}
    </button>
  )
}
