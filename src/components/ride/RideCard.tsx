/**
 * RideCard Component
 * Displays a summary card for a ride (used in history list)
 */

import { useNavigate } from 'react-router-dom'
import { MapPin, Navigation, Clock, CreditCard, ChevronRight } from 'lucide-react'

import { Badge } from '@/components/common/Badge'
import { Card } from '@/components/common/Card'
import { formatCurrency, formatDate, formatTime } from '@/utils/formatters'
import { cn } from '@/utils/cn'

import type { Ride, RideStatus } from '@/types/ride.types'

interface RideCardProps {
  ride: Ride
  onClick?: () => void
  showDetails?: boolean
}

const statusConfig: Record<RideStatus, { label: string; variant: 'success' | 'warning' | 'danger' | 'primary' | 'secondary' }> = {
  REQUESTED: { label: 'Requested', variant: 'warning' },
  ACCEPTED: { label: 'Accepted', variant: 'primary' },
  ARRIVED: { label: 'Driver Arrived', variant: 'primary' },
  IN_PROGRESS: { label: 'In Progress', variant: 'primary' },
  COMPLETED: { label: 'Completed', variant: 'success' },
  CANCELLED: { label: 'Cancelled', variant: 'danger' },
}

export function RideCard({ ride, onClick, showDetails = true }: RideCardProps) {
  const navigate = useNavigate()
  const status = statusConfig[ride.status]

  const handleClick = () => {
    if (onClick) {
      onClick()
    } else {
      navigate(`/rider/ride/${ride.id}`)
    }
  }

  return (
    <Card
      className={cn(
        'p-4 transition-all',
        onClick && 'cursor-pointer hover:shadow-md'
      )}
      onClick={handleClick}
    >
      {/* Header - Date and Status */}
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm text-gray-500">
          {formatDate(ride.requestedAt)} at {formatTime(ride.requestedAt)}
        </div>
        <Badge variant={status.variant} size="sm">
          {status.label}
        </Badge>
      </div>

      {/* Locations */}
      <div className="space-y-2 mb-3">
        {/* Pickup */}
        <div className="flex items-start gap-3">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 flex-shrink-0 mt-0.5">
            <MapPin className="h-3.5 w-3.5 text-green-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-500">Pickup</p>
            <p className="text-sm text-gray-900 truncate">{ride.pickupAddress}</p>
          </div>
        </div>

        {/* Dropoff */}
        <div className="flex items-start gap-3">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-red-100 flex-shrink-0 mt-0.5">
            <Navigation className="h-3.5 w-3.5 text-red-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-500">Dropoff</p>
            <p className="text-sm text-gray-900 truncate">{ride.dropoffAddress}</p>
          </div>
        </div>
      </div>

      {/* Footer - Fare and Details */}
      {showDetails && (
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{ride.durationMinutes} min</span>
            </div>
            <div className="flex items-center gap-1">
              <span>{ride.distanceKm.toFixed(1)} km</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-gray-900 font-semibold">
              <CreditCard className="h-4 w-4 text-gray-500" />
              <span>{formatCurrency(ride.fare)}</span>
            </div>
            {onClick && (
              <ChevronRight className="h-5 w-5 text-gray-400" />
            )}
          </div>
        </div>
      )}
    </Card>
  )
}
