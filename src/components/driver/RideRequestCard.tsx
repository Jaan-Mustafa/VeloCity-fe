/**
 * RideRequestCard Component
 * Shows incoming ride request for driver to accept/decline
 */

import { useState, useEffect } from 'react'
import {
  MapPin,
  Navigation,
  Clock,
  User,
  Star,
  X,
  Check,
  DollarSign,
} from 'lucide-react'
import { motion } from 'framer-motion'

import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Avatar } from '@/components/common/Avatar'
import { formatCurrency, formatDistance } from '@/utils/formatters'
import { cn } from '@/utils/cn'

import type { Ride } from '@/types/ride.types'

interface RideRequestCardProps {
  ride: Ride
  onAccept: (rideId: number) => Promise<void>
  onDecline: (rideId: number) => void
  timeoutSeconds?: number
  className?: string
}

export function RideRequestCard({
  ride,
  onAccept,
  onDecline,
  timeoutSeconds = 30,
  className,
}: RideRequestCardProps) {
  const [timeLeft, setTimeLeft] = useState(timeoutSeconds)
  const [isAccepting, setIsAccepting] = useState(false)

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0) {
      onDecline(ride.id)
      return
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [timeLeft, ride.id, onDecline])

  const handleAccept = async () => {
    setIsAccepting(true)
    try {
      await onAccept(ride.id)
    } finally {
      setIsAccepting(false)
    }
  }

  const progressPercent = (timeLeft / timeoutSeconds) * 100

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 50, scale: 0.95 }}
      className={className}
    >
      <Card className="overflow-hidden shadow-2xl">
        {/* Timer progress bar */}
        <div className="h-1 bg-gray-200">
          <motion.div
            className="h-full bg-primary-500"
            initial={{ width: '100%' }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 1, ease: 'linear' }}
          />
        </div>

        <div className="p-4 space-y-4">
          {/* Header with time and fare */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-full font-bold',
                  timeLeft <= 10 ? 'bg-red-100 text-red-600' : 'bg-primary-100 text-primary-600'
                )}
              >
                {timeLeft}s
              </div>
              <span className="text-sm text-gray-500">to respond</span>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(ride.fare)}</p>
              <p className="text-sm text-gray-500">
                {ride.distanceKm.toFixed(1)} km • {ride.durationMinutes} min
              </p>
            </div>
          </div>

          {/* Locations */}
          <div className="space-y-3">
            {/* Pickup */}
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 flex-shrink-0">
                <MapPin className="h-4 w-4 text-green-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Pickup</p>
                <p className="text-sm text-gray-900 font-medium truncate">
                  {ride.pickupAddress}
                </p>
              </div>
            </div>

            {/* Connector line */}
            <div className="ml-4 border-l-2 border-dashed border-gray-200 h-4" />

            {/* Dropoff */}
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100 flex-shrink-0">
                <Navigation className="h-4 w-4 text-red-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Dropoff</p>
                <p className="text-sm text-gray-900 font-medium truncate">
                  {ride.dropoffAddress}
                </p>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              fullWidth
              onClick={() => onDecline(ride.id)}
              leftIcon={<X className="h-5 w-5" />}
              className="border-red-200 text-red-600 hover:bg-red-50"
            >
              Decline
            </Button>
            <Button
              variant="primary"
              fullWidth
              isLoading={isAccepting}
              onClick={handleAccept}
              leftIcon={<Check className="h-5 w-5" />}
              className="bg-green-500 hover:bg-green-600"
            >
              Accept
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}

/**
 * Compact ride request notification
 */
export function RideRequestNotification({
  ride,
  onTap,
  className,
}: {
  ride: Ride
  onTap: () => void
  className?: string
}) {
  return (
    <motion.button
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      onClick={onTap}
      className={cn(
        'w-full flex items-center gap-3 p-4 bg-primary-600 text-white rounded-xl shadow-lg',
        className
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20">
        <User className="h-6 w-6" />
      </div>
      <div className="flex-1 text-left">
        <p className="font-semibold">New Ride Request</p>
        <p className="text-sm text-primary-100">
          {formatCurrency(ride.fare)} • {ride.distanceKm.toFixed(1)} km
        </p>
      </div>
      <div className="text-sm font-medium bg-white/20 px-3 py-1 rounded-full">
        Tap to view
      </div>
    </motion.button>
  )
}
