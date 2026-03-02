/**
 * EarningsCard Component
 * Displays driver earnings summary
 */

import { TrendingUp, TrendingDown, Car, Clock, DollarSign } from 'lucide-react'

import { Card } from '@/components/common/Card'
import { formatCurrency } from '@/utils/formatters'
import { cn } from '@/utils/cn'

interface EarningsCardProps {
  amount: number
  rides: number
  hours: number
  period: string
  trend?: number // percentage change from previous period
  className?: string
}

export function EarningsCard({
  amount,
  rides,
  hours,
  period,
  trend,
  className,
}: EarningsCardProps) {
  const isPositiveTrend = trend && trend > 0

  return (
    <Card className={cn('p-5', className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">
          {period}
        </p>
        {trend !== undefined && (
          <div
            className={cn(
              'flex items-center gap-1 text-sm font-medium',
              isPositiveTrend ? 'text-green-600' : 'text-red-600'
            )}
          >
            {isPositiveTrend ? (
              <TrendingUp className="h-4 w-4" />
            ) : (
              <TrendingDown className="h-4 w-4" />
            )}
            <span>{Math.abs(trend)}%</span>
          </div>
        )}
      </div>

      {/* Amount */}
      <p className="text-3xl font-bold text-gray-900 mb-4">
        {formatCurrency(amount)}
      </p>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-100">
            <Car className="h-4 w-4 text-primary-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{rides}</p>
            <p className="text-xs text-gray-500">Rides</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{hours.toFixed(1)}h</p>
            <p className="text-xs text-gray-500">Online</p>
          </div>
        </div>
      </div>
    </Card>
  )
}

/**
 * Compact earnings summary for dashboard
 */
export function EarningsSummary({
  todayEarnings,
  todayRides,
  className,
}: {
  todayEarnings: number
  todayRides: number
  className?: string
}) {
  return (
    <Card className={cn('p-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white', className)}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-primary-100 text-sm">Today's Earnings</p>
          <p className="text-2xl font-bold">{formatCurrency(todayEarnings)}</p>
        </div>
        <div className="flex items-center gap-2 bg-white/20 px-3 py-2 rounded-lg">
          <Car className="h-5 w-5" />
          <div>
            <p className="text-lg font-semibold">{todayRides}</p>
            <p className="text-xs text-primary-100">trips</p>
          </div>
        </div>
      </div>
    </Card>
  )
}

/**
 * Weekly earnings bar chart
 */
interface WeeklyEarningsProps {
  data: { day: string; amount: number }[]
  className?: string
}

export function WeeklyEarningsChart({ data, className }: WeeklyEarningsProps) {
  const maxAmount = Math.max(...data.map((d) => d.amount), 1)

  return (
    <Card className={cn('p-4', className)}>
      <h3 className="text-sm font-medium text-gray-500 mb-4">This Week</h3>
      <div className="flex items-end justify-between gap-2 h-32">
        {data.map((item, index) => {
          const heightPercent = (item.amount / maxAmount) * 100
          const isToday = index === data.length - 1

          return (
            <div key={item.day} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex justify-center">
                <div
                  className={cn(
                    'w-full max-w-[32px] rounded-t-lg transition-all',
                    isToday ? 'bg-primary-500' : 'bg-gray-200'
                  )}
                  style={{ height: `${Math.max(heightPercent, 4)}%` }}
                />
              </div>
              <span
                className={cn(
                  'text-xs font-medium',
                  isToday ? 'text-primary-600' : 'text-gray-500'
                )}
              >
                {item.day}
              </span>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
