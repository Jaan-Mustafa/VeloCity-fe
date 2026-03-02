/**
 * Driver Earnings Page
 * View earnings summary and ride history
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  TrendingUp,
  Car,
  Clock,
  ChevronRight,
  DollarSign,
} from 'lucide-react'

import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Badge } from '@/components/common/Badge'
import {
  EarningsCard,
  WeeklyEarningsChart,
} from '@/components/driver/EarningsCard'
import { formatCurrency, formatDate } from '@/utils/formatters'
import { cn } from '@/utils/cn'

type TimePeriod = 'today' | 'week' | 'month'

// Mock earnings data
const mockEarnings = {
  today: { amount: 1250, rides: 8, hours: 6.5, trend: 12 },
  week: { amount: 8500, rides: 52, hours: 42, trend: 8 },
  month: { amount: 32000, rides: 195, hours: 168, trend: 15 },
}

const mockWeeklyData = [
  { day: 'Mon', amount: 1100 },
  { day: 'Tue', amount: 1450 },
  { day: 'Wed', amount: 980 },
  { day: 'Thu', amount: 1600 },
  { day: 'Fri', amount: 1800 },
  { day: 'Sat', amount: 2200 },
  { day: 'Sun', amount: 1250 },
]

const mockRecentRides = [
  {
    id: 1,
    pickupAddress: '123 Main St',
    dropoffAddress: '456 Oak Ave',
    fare: 180,
    time: '10:30 AM',
    distance: 4.5,
    duration: 18,
  },
  {
    id: 2,
    pickupAddress: '789 Pine Rd',
    dropoffAddress: 'Airport Terminal 2',
    fare: 450,
    time: '9:15 AM',
    distance: 15.2,
    duration: 35,
  },
  {
    id: 3,
    pickupAddress: 'Central Mall',
    dropoffAddress: '22 Park Lane',
    fare: 120,
    time: '8:00 AM',
    distance: 3.2,
    duration: 12,
  },
]

export function DriverEarningsPage() {
  const navigate = useNavigate()
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('today')

  const earnings = mockEarnings[selectedPeriod]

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
          <h1 className="text-lg font-semibold text-gray-900">Earnings</h1>
        </div>
      </header>

      {/* Period selector */}
      <div className="sticky top-14 z-10 bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex gap-2">
          {(['today', 'week', 'month'] as const).map((period) => (
            <button
              key={period}
              onClick={() => setSelectedPeriod(period)}
              className={cn(
                'flex-1 py-2 px-4 rounded-lg font-medium text-sm transition-colors',
                selectedPeriod === period
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              )}
            >
              {period === 'today' ? 'Today' : period === 'week' ? 'This Week' : 'This Month'}
            </button>
          ))}
        </div>
      </div>

      <main className="px-4 py-6 space-y-6">
        {/* Main earnings card */}
        <EarningsCard
          amount={earnings.amount}
          rides={earnings.rides}
          hours={earnings.hours}
          period={
            selectedPeriod === 'today'
              ? "Today's Earnings"
              : selectedPeriod === 'week'
              ? 'Weekly Earnings'
              : 'Monthly Earnings'
          }
          trend={earnings.trend}
        />

        {/* Weekly chart (show only for week/month view) */}
        {selectedPeriod !== 'today' && (
          <WeeklyEarningsChart data={mockWeeklyData} />
        )}

        {/* Stats breakdown */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="p-3 text-center">
            <DollarSign className="h-5 w-5 text-green-500 mx-auto mb-1" />
            <p className="text-lg font-bold text-gray-900">
              {formatCurrency(earnings.amount / Math.max(earnings.rides, 1))}
            </p>
            <p className="text-xs text-gray-500">Per Ride</p>
          </Card>
          <Card className="p-3 text-center">
            <TrendingUp className="h-5 w-5 text-primary-500 mx-auto mb-1" />
            <p className="text-lg font-bold text-gray-900">
              {formatCurrency(earnings.amount / Math.max(earnings.hours, 1))}
            </p>
            <p className="text-xs text-gray-500">Per Hour</p>
          </Card>
          <Card className="p-3 text-center">
            <Car className="h-5 w-5 text-amber-500 mx-auto mb-1" />
            <p className="text-lg font-bold text-gray-900">
              {(earnings.rides / Math.max(earnings.hours, 1)).toFixed(1)}
            </p>
            <p className="text-xs text-gray-500">Rides/Hour</p>
          </Card>
        </div>

        {/* Recent rides */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Rides</h2>
            <button
              onClick={() => navigate('/driver/history')}
              className="text-sm text-primary-600 font-medium flex items-center gap-1"
            >
              View All
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <Card className="divide-y divide-gray-100 overflow-hidden">
            {mockRecentRides.map((ride) => (
              <div key={ride.id} className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-500">{ride.time}</span>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(ride.fare)}
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-gray-900 truncate">{ride.pickupAddress}</p>
                  <p className="text-sm text-gray-500 truncate">→ {ride.dropoffAddress}</p>
                </div>
                <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                  <span>{ride.distance} km</span>
                  <span>•</span>
                  <span>{ride.duration} min</span>
                </div>
              </div>
            ))}
          </Card>
        </div>

        {/* Payout info */}
        <Card className="p-4 bg-primary-50 border-primary-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-primary-900">Next Payout</p>
              <p className="text-sm text-primary-700">
                {formatCurrency(mockEarnings.week.amount)} on Friday
              </p>
            </div>
            <Button variant="outline" size="sm">
              View Details
            </Button>
          </div>
        </Card>
      </main>
    </div>
  )
}
