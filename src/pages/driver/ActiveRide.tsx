/**
 * Driver Active Ride Page
 * Manage active ride: navigation, status transitions
 */

import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Phone,
  MessageSquare,
  MapPin,
  Navigation,
  Flag,
  AlertCircle,
  Check,
  Play,
  CheckCircle,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { MapView } from '@/components/map/MapView'
import {
  CurrentLocationMarker,
  PickupMarker,
  DropoffMarker,
} from '@/components/map/MapMarkers'
import { RouteDisplay } from '@/components/map/RouteDisplay'
import { Button } from '@/components/common/Button'
import { Card } from '@/components/common/Card'
import { Avatar } from '@/components/common/Avatar'
import { Spinner } from '@/components/common/Spinner'
import { RideStatusIndicator } from '@/components/ride/RideStatusTimeline'

import { useGeolocation } from '@/hooks/useGeolocation'
import { useRide } from '@/hooks/queries/useRides'
import {
  useMarkArrived,
  useStartRide,
  useCompleteRide,
  useUpdateLocation,
  useDriverProfile,
} from '@/hooks/queries/useDriver'
import { formatCurrency } from '@/utils/formatters'
import { cn } from '@/utils/cn'

import type { RideStatus } from '@/types/ride.types'

// Status action configuration
const statusActions: Record<
  RideStatus,
  { label: string; nextAction: string; icon: React.ReactNode; color: string } | null
> = {
  REQUESTED: null,
  ACCEPTED: {
    label: "I've Arrived",
    nextAction: 'markArrived',
    icon: <MapPin className="h-5 w-5" />,
    color: 'bg-blue-500 hover:bg-blue-600',
  },
  ARRIVED: {
    label: 'Start Ride',
    nextAction: 'startRide',
    icon: <Play className="h-5 w-5" />,
    color: 'bg-amber-500 hover:bg-amber-600',
  },
  IN_PROGRESS: {
    label: 'Complete Ride',
    nextAction: 'completeRide',
    icon: <CheckCircle className="h-5 w-5" />,
    color: 'bg-green-500 hover:bg-green-600',
  },
  COMPLETED: null,
  CANCELLED: null,
}

export function DriverActiveRidePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const rideId = parseInt(id || '0')

  const { coordinates: currentLocation } = useGeolocation()
  // Poll ride data every 5 seconds for status updates
  const { data: ride, isLoading, error, refetch } = useRide(rideId, {
    enabled: !!rideId,
    refetchInterval: 5000,
  })
  const { data: driver } = useDriverProfile()

  const markArrived = useMarkArrived()
  const startRide = useStartRide()
  const completeRide = useCompleteRide()
  const updateLocation = useUpdateLocation()

  const [isProcessing, setIsProcessing] = useState(false)

  // Update driver location periodically
  useEffect(() => {
    if (!driver?.id || !currentLocation) return

    const interval = setInterval(() => {
      updateLocation.mutate({
        driverId: driver.id,
        location: {
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
        },
      })
    }, 15000)

    return () => clearInterval(interval)
  }, [driver?.id, currentLocation?.latitude, currentLocation?.longitude])

  // Handle status action
  const handleStatusAction = async () => {
    if (!ride || !driver?.id) return

    setIsProcessing(true)
    try {
      switch (ride.status) {
        case 'ACCEPTED':
          await markArrived.mutateAsync({ rideId: ride.id, driverId: driver.id })
          toast.success('Marked as arrived!')
          break
        case 'ARRIVED':
          await startRide.mutateAsync({ rideId: ride.id, driverId: driver.id })
          toast.success('Ride started!')
          break
        case 'IN_PROGRESS':
          await completeRide.mutateAsync({ rideId: ride.id, driverId: driver.id })
          toast.success('Ride completed!')
          navigate('/driver')
          return
      }
      refetch()
    } catch (error) {
      toast.error('Failed to update ride status')
    } finally {
      setIsProcessing(false)
    }
  }

  // Handle call rider
  const handleCallRider = () => {
    // In a real app, this would use the rider's phone number
    window.location.href = 'tel:+1234567890'
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Spinner size="lg" />
      </div>
    )
  }

  if (error || !ride) {
    return (
      <div className="flex flex-col items-center justify-center h-screen p-4">
        <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Ride not found</h2>
        <p className="text-gray-600 mb-6">We couldn't find this ride</p>
        <Button onClick={() => navigate('/driver')}>Go to Dashboard</Button>
      </div>
    )
  }

  const pickup = { latitude: ride.pickupLatitude, longitude: ride.pickupLongitude }
  const dropoff = { latitude: ride.dropoffLatitude, longitude: ride.dropoffLongitude }

  const statusAction = statusActions[ride.status]
  const isNavigatingToPickup = ride.status === 'ACCEPTED'
  const destination = isNavigatingToPickup ? pickup : dropoff

  return (
    <div className="relative h-screen w-full overflow-hidden">
      {/* Map */}
      <MapView
        center={currentLocation || pickup}
        fitBounds={[currentLocation || pickup, destination]}
        className="absolute inset-0"
      >
        {/* Current location */}
        {currentLocation && <CurrentLocationMarker position={currentLocation} />}

        {/* Pickup marker */}
        <PickupMarker position={pickup} address={ride.pickupAddress} />

        {/* Dropoff marker */}
        {ride.status !== 'ACCEPTED' && (
          <DropoffMarker position={dropoff} address={ride.dropoffAddress} />
        )}

        {/* Route to destination */}
        {currentLocation && (
          <RouteDisplay
            start={currentLocation}
            end={destination}
          />
        )}
      </MapView>

      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 p-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/driver')}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md"
          >
            <ArrowLeft className="h-5 w-5 text-gray-700" />
          </button>
          <Card className="flex-1 px-4 py-2">
            <RideStatusIndicator status={ride.status} />
          </Card>
        </div>
      </div>

      {/* Navigation instruction */}
      <div className="absolute top-20 left-4 right-4 z-10">
        <Card className="p-4 bg-primary-600 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
              {isNavigatingToPickup ? (
                <MapPin className="h-5 w-5" />
              ) : (
                <Navigation className="h-5 w-5" />
              )}
            </div>
            <div className="flex-1">
              <p className="text-sm text-primary-100">
                {isNavigatingToPickup ? 'Navigate to pickup' : 'Navigate to dropoff'}
              </p>
              <p className="font-medium truncate">
                {isNavigatingToPickup ? ride.pickupAddress : ride.dropoffAddress}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Bottom Panel */}
      <div className="absolute bottom-0 left-0 right-0 z-10 bg-white rounded-t-3xl shadow-2xl">
        <div className="px-4 py-6 space-y-4">
          {/* Rider info */}
          <div className="flex items-center gap-4">
            <Avatar size="lg" name="Rider" />
            <div className="flex-1">
              <p className="font-semibold text-gray-900">Rider</p>
              <p className="text-sm text-gray-500">
                {ride.distanceKm.toFixed(1)} km • {ride.durationMinutes} min
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleCallRider}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-600"
              >
                <Phone className="h-5 w-5" />
              </button>
              <button className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                <MessageSquare className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Locations */}
          <Card className="p-3 bg-gray-50">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 flex-shrink-0 mt-0.5">
                  <MapPin className="h-3.5 w-3.5 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500">Pickup</p>
                  <p className="text-sm text-gray-900 truncate">{ride.pickupAddress}</p>
                </div>
              </div>
              <div className="ml-3 border-l-2 border-dashed border-gray-300 h-2" />
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-red-100 flex-shrink-0 mt-0.5">
                  <Flag className="h-3.5 w-3.5 text-red-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500">Dropoff</p>
                  <p className="text-sm text-gray-900 truncate">{ride.dropoffAddress}</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Fare */}
          <div className="flex items-center justify-between py-2">
            <span className="text-gray-600">Fare</span>
            <span className="text-xl font-bold text-gray-900">{formatCurrency(ride.fare)}</span>
          </div>

          {/* Action button */}
          {statusAction && (
            <Button
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isProcessing}
              onClick={handleStatusAction}
              leftIcon={statusAction.icon}
              className={statusAction.color}
            >
              {statusAction.label}
            </Button>
          )}

          {/* Ride completed */}
          {ride.status === 'COMPLETED' && (
            <div className="text-center py-4">
              <div className="flex items-center justify-center gap-2 text-green-600 mb-2">
                <CheckCircle className="h-6 w-6" />
                <span className="font-semibold">Ride Completed</span>
              </div>
              <p className="text-gray-600 mb-4">
                You earned {formatCurrency(ride.fare)} from this ride
              </p>
              <Button onClick={() => navigate('/driver')}>Back to Dashboard</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
