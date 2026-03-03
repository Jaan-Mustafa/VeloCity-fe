/**
 * Driver Dashboard Page
 * Main page for drivers with map, online toggle, and ride management
 */

import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Menu,
  Bell,
  Settings,
  TrendingUp,
  MapPin,
  Navigation,
  ChevronRight,
  Wallet,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { AnimatePresence } from 'framer-motion'

import { MapView } from '@/components/map/MapView'
import { CurrentLocationMarker } from '@/components/map/MapMarkers'
import { Card } from '@/components/common/Card'
import { Avatar } from '@/components/common/Avatar'
import { Badge } from '@/components/common/Badge'
import { Spinner } from '@/components/common/Spinner'
import { OnlineToggle } from '@/components/driver/OnlineToggle'
import { RideRequestCard } from '@/components/driver/RideRequestCard'
import { EarningsSummary } from '@/components/driver/EarningsCard'

import { useGeolocation } from '@/hooks/useGeolocation'
import { useAuthStore } from '@/store/authStore'
import {
  useDriverProfile,
  useUpdateAvailability,
  useUpdateLocation,
  useDriverActiveRide,
  useAcceptRide,
  usePendingRidesForDriver,
} from '@/hooks/queries/useDriver'
import { formatCurrency } from '@/utils/formatters'
import { cn } from '@/utils/cn'

export function DriverDashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const {
    coordinates: currentLocation,
    isLoading: isLocating,
    refresh: refreshLocation,
  } = useGeolocation()

  // Driver profile and status
  const { data: driver, isLoading: driverLoading } = useDriverProfile()
  const updateAvailability = useUpdateAvailability()
  const updateLocation = useUpdateLocation()
  const acceptRide = useAcceptRide()

  // Check for active ride - always enabled to catch rides even when toggled offline
  const { data: activeRide } = useDriverActiveRide(driver?.id, {
    enabled: !!driver,
    refetchInterval: 3000,
  })

  // Fetch pending ride requests when driver is online and has no active ride
  const { data: pendingRides } = usePendingRidesForDriver(driver?.id, {
    enabled: !!driver && driver.isAvailable && !activeRide,
    refetchInterval: 5000, // Poll every 5 seconds
  })

  // Track declined ride IDs to filter them out
  const [declinedRideIds, setDeclinedRideIds] = useState<Set<number>>(new Set())

  // Get the first pending ride that hasn't been declined
  const incomingRide = pendingRides?.find(ride => !declinedRideIds.has(ride.id)) ?? null

  // Mock earnings data
  const [todayEarnings] = useState({ amount: 1250, rides: 8 })

  // Update location periodically when online
  useEffect(() => {
    if (!driver?.id || !driver.isAvailable || !currentLocation) return

    const interval = setInterval(() => {
      updateLocation.mutate({
        driverId: driver.id,
        location: {
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
        },
      })
    }, 30000) // Update every 30 seconds

    // Update immediately
    updateLocation.mutate({
      driverId: driver.id,
      location: {
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
      },
    })

    return () => clearInterval(interval)
  }, [driver?.id, driver?.isAvailable, currentLocation?.latitude, currentLocation?.longitude])

  // Handle availability toggle
  const handleToggleOnline = async (isOnline: boolean) => {
    if (!driver?.id) return

    try {
      await updateAvailability.mutateAsync({
        driverId: driver.id,
        isAvailable: isOnline,
      })
      toast.success(isOnline ? 'You are now online!' : 'You are now offline')
    } catch (error) {
      toast.error('Failed to update status')
      throw error
    }
  }

  // Handle accept ride
  const handleAcceptRide = async (rideId: number) => {
    if (!driver?.id) return
    try {
      await acceptRide.mutateAsync({ rideId, driverId: driver.id })
      toast.success('Ride accepted!')
      navigate(`/driver/ride/${rideId}`)
    } catch (error) {
      toast.error('Failed to accept ride')
    }
  }

  // Handle decline ride
  const handleDeclineRide = (rideId: number) => {
    setDeclinedRideIds(prev => new Set(prev).add(rideId))
    toast('Ride declined', { icon: '🚫' })
  }

  // Check if there's an active ride that needs attention
  const hasActiveRide = activeRide &&
    activeRide.status !== 'COMPLETED' &&
    activeRide.status !== 'CANCELLED'

  // Navigate to active ride
  const handleGoToActiveRide = () => {
    if (activeRide) {
      navigate(`/driver/ride/${activeRide.id}`)
    }
  }

  // Driver not registered yet
  if (!driverLoading && !driver) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-6 text-center">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MapPin className="h-8 w-8 text-primary-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Complete Driver Registration
          </h2>
          <p className="text-gray-600 mb-6">
            You need to complete your driver registration before you can start accepting rides.
          </p>
          <button
            onClick={() => navigate('/driver/register')}
            className="w-full py-3 px-4 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors"
          >
            Register as Driver
          </button>
        </Card>
      </div>
    )
  }

  // Driver pending verification
  if (driver?.status === 'PENDING') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-6 text-center">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Spinner size="lg" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Verification Pending
          </h2>
          <p className="text-gray-600 mb-4">
            Your driver account is being reviewed. This usually takes 24-48 hours.
          </p>
          <Badge variant="warning" size="md">Pending Verification</Badge>
        </Card>
      </div>
    )
  }

  return (
    <div className="relative h-screen w-full overflow-hidden">
      {/* Map */}
      <MapView
        center={currentLocation || undefined}
        zoom={15}
        className="absolute inset-0"
      >
        {currentLocation && (
          <CurrentLocationMarker position={currentLocation} showAccuracyCircle />
        )}
      </MapView>

      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 p-4">
        <div className="flex items-center justify-between">
          <button className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md">
            <Menu className="h-5 w-5 text-gray-700" />
          </button>

          {/* Driver status - Click to go to profile */}
          <button
            onClick={() => navigate('/profile')}
            className="flex items-center gap-3 bg-white rounded-full pl-2 pr-4 py-1 shadow-md hover:bg-gray-50 transition-colors"
          >
            <Avatar
              size="md"
              name={user?.name}
              src={user?.profileImageUrl || undefined}
            />
            <div className="text-left">
              <p className="text-sm font-medium text-gray-900">{user?.name}</p>
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <span>⭐</span>
                <span>{driver?.rating?.toFixed(1) || '5.0'}</span>
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/wallet')}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md hover:bg-gray-50"
            >
              <Wallet className="h-5 w-5 text-gray-700" />
            </button>
            <button className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md">
              <Bell className="h-5 w-5 text-gray-700" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Panel */}
      <div className="absolute bottom-0 left-0 right-0 z-10 p-4 space-y-4">
        {/* Active Ride Card - Show when driver has an ongoing ride */}
        {hasActiveRide && (
          <Card
            className="p-4 bg-primary-600 text-white cursor-pointer hover:bg-primary-700 transition-colors"
            onClick={handleGoToActiveRide}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20">
                  <Navigation className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-semibold text-lg">Active Ride</p>
                  <p className="text-primary-100 text-sm">
                    {activeRide.status === 'ACCEPTED' && 'Navigate to pickup'}
                    {activeRide.status === 'ARRIVED' && 'Waiting for rider - Tap to start ride'}
                    {activeRide.status === 'IN_PROGRESS' && 'Ride in progress'}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-6 w-6" />
            </div>
          </Card>
        )}

        {/* Incoming ride request */}
        <AnimatePresence>
          {incomingRide && (
            <RideRequestCard
              ride={incomingRide}
              onAccept={handleAcceptRide}
              onDecline={handleDeclineRide}
              timeoutSeconds={30}
            />
          )}
        </AnimatePresence>

        {/* Earnings summary */}
        {driver?.isAvailable && !incomingRide && !hasActiveRide && (
          <EarningsSummary
            todayEarnings={todayEarnings.amount}
            todayRides={todayEarnings.rides}
          />
        )}

        {/* Online toggle - hide when there's an active ride */}
        {!incomingRide && !hasActiveRide && (
          <div className="flex justify-center">
            <OnlineToggle
              isOnline={driver?.isAvailable || false}
              onToggle={handleToggleOnline}
              disabled={driverLoading || updateAvailability.isPending}
            />
          </div>
        )}

        {/* Quick stats when offline */}
        {!driver?.isAvailable && !incomingRide && !hasActiveRide && (
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Today's Earnings</p>
                <p className="text-xl font-bold text-gray-900">
                  {formatCurrency(todayEarnings.amount)}
                </p>
              </div>
              <button
                onClick={() => navigate('/driver/earnings')}
                className="flex items-center gap-2 text-primary-600 text-sm font-medium"
              >
                <TrendingUp className="h-4 w-4" />
                View Details
              </button>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
