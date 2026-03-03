/**
 * Driver Trip History Page
 * Shows paginated list of past trips for drivers
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Clock, Car } from 'lucide-react'

import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Spinner } from '@/components/common/Spinner'
import { EmptyState } from '@/components/common/EmptyState'
import { RideCard } from '@/components/ride/RideCard'
import { BottomNav } from '@/components/layout/BottomNav'

import { useDriverRideHistory } from '@/hooks/queries/useDriver'
import { cn } from '@/utils/cn'

type FilterType = 'all' | 'completed' | 'cancelled'

export function DriverTripsPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const [filter, setFilter] = useState<FilterType>('all')
  const pageSize = 20

  const { data, isLoading, error } = useDriverRideHistory(page, pageSize)

  // Filter rides based on selected filter
  const filteredRides = data?.content?.filter((ride) => {
    if (filter === 'all') return true
    if (filter === 'completed') return ride.status === 'COMPLETED'
    if (filter === 'cancelled') return ride.status === 'CANCELLED'
    return true
  }) || []

  const handleRideClick = (rideId: number) => {
    navigate(`/driver/ride/${rideId}`)
  }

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
          <h1 className="text-lg font-semibold text-gray-900">My Trips</h1>
        </div>
      </header>

      {/* Filters */}
      <div className="sticky top-14 z-10 bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
          <FilterChip
            active={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            All
          </FilterChip>
          <FilterChip
            active={filter === 'completed'}
            onClick={() => setFilter('completed')}
          >
            Completed
          </FilterChip>
          <FilterChip
            active={filter === 'cancelled'}
            onClick={() => setFilter('cancelled')}
          >
            Cancelled
          </FilterChip>
        </div>
      </div>

      <main className="px-4 py-6">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Spinner size="lg" />
          </div>
        ) : error ? (
          <Card className="p-6 text-center">
            <p className="text-red-600">Failed to load trips</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => window.location.reload()}
            >
              Retry
            </Button>
          </Card>
        ) : filteredRides.length === 0 ? (
          <EmptyState
            icon={<Car className="h-12 w-12" />}
            title="No trips found"
            description={
              filter === 'all'
                ? "You haven't completed any trips yet"
                : `No ${filter} trips found`
            }
            action={
              <Button onClick={() => navigate('/driver')}>Go Online</Button>
            }
          />
        ) : (
          <div className="space-y-4">
            {filteredRides.map((ride) => (
              <RideCard
                key={ride.id}
                ride={ride}
                onClick={() => handleRideClick(ride.id)}
                showDriver={false}
              />
            ))}

            {/* Pagination */}
            {data && data.totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={data.first}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                >
                  Previous
                </Button>
                <span className="text-sm text-gray-600">
                  Page {data.number + 1} of {data.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={data.last}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  )
}

// Filter chip component
function FilterChip({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors',
        active
          ? 'bg-primary-600 text-white'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      )}
    >
      {children}
    </button>
  )
}
