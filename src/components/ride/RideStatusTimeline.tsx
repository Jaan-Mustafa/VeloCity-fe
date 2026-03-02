/**
 * RideStatusTimeline Component
 * Shows the progress of a ride through different statuses
 */

import { Check, Clock, Car, MapPin, Navigation, Flag, X } from 'lucide-react'
import { cn } from '@/utils/cn'
import type { RideStatus } from '@/types/ride.types'

interface RideStatusTimelineProps {
  status: RideStatus
  className?: string
}

interface StatusStep {
  status: RideStatus
  label: string
  icon: React.ReactNode
}

const steps: StatusStep[] = [
  { status: 'REQUESTED', label: 'Requested', icon: <Clock className="h-4 w-4" /> },
  { status: 'ACCEPTED', label: 'Accepted', icon: <Check className="h-4 w-4" /> },
  { status: 'ARRIVED', label: 'Driver Arrived', icon: <MapPin className="h-4 w-4" /> },
  { status: 'IN_PROGRESS', label: 'In Progress', icon: <Car className="h-4 w-4" /> },
  { status: 'COMPLETED', label: 'Completed', icon: <Flag className="h-4 w-4" /> },
]

const statusOrder: Record<RideStatus, number> = {
  REQUESTED: 0,
  ACCEPTED: 1,
  ARRIVED: 2,
  IN_PROGRESS: 3,
  COMPLETED: 4,
  CANCELLED: -1,
}

export function RideStatusTimeline({ status, className }: RideStatusTimelineProps) {
  const currentStepIndex = statusOrder[status]

  // If cancelled, show cancelled state
  if (status === 'CANCELLED') {
    return (
      <div className={cn('flex items-center gap-3 p-4 bg-red-50 rounded-xl', className)}>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
          <X className="h-5 w-5 text-red-600" />
        </div>
        <div>
          <p className="font-medium text-red-900">Ride Cancelled</p>
          <p className="text-sm text-red-600">This ride has been cancelled</p>
        </div>
      </div>
    )
  }

  return (
    <div className={cn('space-y-3', className)}>
      {steps.map((step, index) => {
        const isCompleted = index < currentStepIndex
        const isCurrent = index === currentStepIndex
        const isPending = index > currentStepIndex

        return (
          <div key={step.status} className="flex items-center gap-3">
            {/* Icon */}
            <div
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-full transition-colors',
                isCompleted && 'bg-green-500 text-white',
                isCurrent && 'bg-primary-500 text-white ring-4 ring-primary-100',
                isPending && 'bg-gray-100 text-gray-400'
              )}
            >
              {isCompleted ? <Check className="h-4 w-4" /> : step.icon}
            </div>

            {/* Label */}
            <div className="flex-1">
              <p
                className={cn(
                  'font-medium',
                  isCompleted && 'text-green-700',
                  isCurrent && 'text-primary-700',
                  isPending && 'text-gray-400'
                )}
              >
                {step.label}
              </p>
            </div>

            {/* Connector line (not for last item) */}
            {index < steps.length - 1 && (
              <div
                className={cn(
                  'absolute left-4 top-8 w-0.5 h-6 -z-10',
                  isCompleted ? 'bg-green-500' : 'bg-gray-200'
                )}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

/**
 * Compact horizontal status indicator
 */
export function RideStatusIndicator({ status, className }: RideStatusTimelineProps) {
  const currentStepIndex = statusOrder[status]

  if (status === 'CANCELLED') {
    return (
      <div className={cn('flex items-center gap-2 text-red-600', className)}>
        <X className="h-4 w-4" />
        <span className="text-sm font-medium">Cancelled</span>
      </div>
    )
  }

  const currentStep = steps[currentStepIndex]

  return (
    <div className={cn('flex items-center gap-3', className)}>
      {/* Progress dots */}
      <div className="flex items-center gap-1">
        {steps.map((step, index) => (
          <div
            key={step.status}
            className={cn(
              'h-2 w-2 rounded-full transition-colors',
              index < currentStepIndex && 'bg-green-500',
              index === currentStepIndex && 'bg-primary-500 ring-2 ring-primary-200',
              index > currentStepIndex && 'bg-gray-200'
            )}
          />
        ))}
      </div>

      {/* Current status */}
      <span className="text-sm font-medium text-gray-700">{currentStep?.label}</span>
    </div>
  )
}
