/**
 * DriverInfoCard Component
 * Displays driver information during an active ride
 */

import { Phone, MessageSquare, Star, Car } from 'lucide-react'

import { Avatar } from '@/components/common/Avatar'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { cn } from '@/utils/cn'

import type { DriverInfo } from '@/types/ride.types'

interface DriverInfoCardProps {
  driver: DriverInfo
  onCall?: () => void
  onMessage?: () => void
  className?: string
  compact?: boolean
}

export function DriverInfoCard({
  driver,
  onCall,
  onMessage,
  className,
  compact = false,
}: DriverInfoCardProps) {
  const handleCall = () => {
    if (onCall) {
      onCall()
    } else {
      window.location.href = `tel:${driver.phone}`
    }
  }

  const handleMessage = () => {
    if (onMessage) {
      onMessage()
    } else {
      window.location.href = `sms:${driver.phone}`
    }
  }

  if (compact) {
    return (
      <Card className={cn('p-3', className)}>
        <div className="flex items-center gap-3">
          <Avatar
            size="md"
            name={driver.name}
            src={driver.profileImageUrl || undefined}
          />
          <div className="flex-1 min-w-0">
            <p className="font-medium text-gray-900 truncate">{driver.name}</p>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <div className="flex items-center gap-0.5">
                <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />
                <span>{driver.rating.toFixed(1)}</span>
              </div>
              <span>-</span>
              <span className="truncate">{driver.vehicleNumber}</span>
            </div>
          </div>
          <button
            onClick={handleCall}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-600 hover:bg-green-200 transition-colors"
          >
            <Phone className="h-5 w-5" />
          </button>
        </div>
      </Card>
    )
  }

  return (
    <Card className={cn('p-4', className)}>
      {/* Driver info */}
      <div className="flex items-center gap-4 mb-4">
        <Avatar
          size="lg"
          name={driver.name}
          src={driver.profileImageUrl || undefined}
        />
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900">{driver.name}</h3>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
              <span className="font-medium">{driver.rating.toFixed(1)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Vehicle info */}
      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl mb-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white shadow-sm">
          <Car className="h-6 w-6 text-gray-700" />
        </div>
        <div>
          <p className="font-medium text-gray-900">{driver.vehicleModel}</p>
          <p className="text-sm text-gray-600">{driver.vehicleNumber}</p>
        </div>
      </div>

      {/* Contact buttons */}
      <div className="flex gap-3">
        <Button
          variant="outline"
          fullWidth
          leftIcon={<MessageSquare className="h-5 w-5" />}
          onClick={handleMessage}
        >
          Message
        </Button>
        <Button
          variant="primary"
          fullWidth
          leftIcon={<Phone className="h-5 w-5" />}
          onClick={handleCall}
        >
          Call
        </Button>
      </div>
    </Card>
  )
}
