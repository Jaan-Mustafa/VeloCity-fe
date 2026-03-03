/**
 * Ride Tracking Page
 * Shows real-time tracking of an active ride
 */

import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  X,
  Phone,
  MessageSquare,
  Navigation,
  MapPin,
  Clock,
  AlertCircle,
  CheckCircle,
  CreditCard,
  Wallet,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { MapView } from '@/components/map/MapView'
import {
  CurrentLocationMarker,
  PickupMarker,
  DropoffMarker,
  DriversLayer,
} from '@/components/map/MapMarkers'
import { RouteDisplay } from '@/components/map/RouteDisplay'
import { Button } from '@/components/common/Button'
import { Card } from '@/components/common/Card'
import { Modal } from '@/components/common/Modal'
import { Spinner } from '@/components/common/Spinner'
import { DriverInfoCard } from '@/components/ride/DriverInfoCard'
import { RideStatusIndicator } from '@/components/ride/RideStatusTimeline'

import { useRide, useCancelRide, usePayRide } from '@/hooks/queries/useRides'
import { useWalletBalance } from '@/hooks/queries/useWallet'
import { useGeolocation } from '@/hooks/useGeolocation'
import { formatCurrency } from '@/utils/formatters'

import type { RideStatus } from '@/types/ride.types'

// Status messages
const statusMessages: Record<RideStatus, { title: string; subtitle: string }> = {
  REQUESTED: {
    title: 'Finding your driver',
    subtitle: 'Please wait while we match you with a nearby driver',
  },
  ACCEPTED: {
    title: 'Driver is on the way',
    subtitle: 'Your driver is heading to your pickup location',
  },
  ARRIVED: {
    title: 'Your driver has arrived',
    subtitle: 'Please head to the pickup point',
  },
  IN_PROGRESS: {
    title: 'Enjoy your ride',
    subtitle: 'You are on your way to the destination',
  },
  COMPLETED: {
    title: 'Ride completed',
    subtitle: 'Please complete your payment',
  },
  CANCELLED: {
    title: 'Ride cancelled',
    subtitle: 'This ride has been cancelled',
  },
}

export function RideTrackingPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const rideId = parseInt(id || '0')

  const { coordinates: currentLocation } = useGeolocation()
  // Poll ride data every 5 seconds to get updated driver location
  const { data: ride, isLoading, error } = useRide(rideId, {
    enabled: !!rideId,
    refetchInterval: 5000, // Poll every 5 seconds for driver location updates
  })
  const cancelRide = useCancelRide()
  const payRide = usePayRide()
  const { data: walletBalance } = useWalletBalance()

  const [showCancelModal, setShowCancelModal] = useState(false)
  const [cancelReason, setCancelReason] = useState('')

  // Get driver location from ride data (real-time from backend)
  const driverLocation = ride?.driver?.latitude && ride?.driver?.longitude
    ? { latitude: ride.driver.latitude, longitude: ride.driver.longitude }
    : null

  const handleCancelRide = async () => {
    try {
      await cancelRide.mutateAsync({ id: rideId, reason: cancelReason })
      toast.success('Ride cancelled')
      navigate('/rider')
    } catch (error) {
      toast.error('Failed to cancel ride')
    }
    setShowCancelModal(false)
  }

  const handlePayRide = async () => {
    try {
      await payRide.mutateAsync(rideId)
      toast.success('Payment successful!')
    } catch (error: any) {
      const message = error?.response?.data?.message || 'Payment failed'
      toast.error(message)
    }
  }

  const canCancel = ride?.status === 'REQUESTED' || ride?.status === 'ACCEPTED'
  const showPaymentUI = ride?.status === 'COMPLETED' && ride?.paymentStatus === 'PENDING'
  const paymentCompleted = ride?.status === 'COMPLETED' && ride?.paymentStatus === 'PAID'
  const hasInsufficientBalance = walletBalance !== undefined && walletBalance < (ride?.fare ?? 0)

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
        <Button onClick={() => navigate('/rider')}>Go Home</Button>
      </div>
    )
  }

  // Get status info with payment-aware messaging
  const getStatusInfo = () => {
    if (ride.status === 'COMPLETED') {
      if (ride.paymentStatus === 'PAID') {
        return {
          title: 'Ride completed',
          subtitle: 'Thank you for riding with us!',
        }
      }
      return {
        title: 'Ride completed',
        subtitle: 'Please complete your payment',
      }
    }
    return statusMessages[ride.status]
  }
  const statusInfo = getStatusInfo()
  const pickup = { latitude: ride.pickupLatitude, longitude: ride.pickupLongitude }
  const dropoff = { latitude: ride.dropoffLatitude, longitude: ride.dropoffLongitude }

  // Determine what to show on map based on status
  const showRouteToPickup = ride.status === 'ACCEPTED' && driverLocation
  const showRouteToDropoff = ride.status === 'IN_PROGRESS' || ride.status === 'COMPLETED'

  return (
    <div className="relative h-screen w-full overflow-hidden">
      {/* Map */}
      <MapView
        center={currentLocation || pickup}
        fitBounds={[pickup, dropoff]}
        className="absolute inset-0"
      >
        {/* Current location */}
        {currentLocation && <CurrentLocationMarker position={currentLocation} />}

        {/* Pickup marker */}
        <PickupMarker position={pickup} address={ride.pickupAddress} />

        {/* Dropoff marker */}
        <DropoffMarker position={dropoff} address={ride.dropoffAddress} />

        {/* Driver marker */}
        {driverLocation && ride.driver && (
          <DriversLayer
            drivers={[{
              driverId: ride.driver.id,
              vehicleType: ride.vehicleType,
              vehicleModel: ride.driver.vehicleModel,
              vehicleNumber: ride.driver.vehicleNumber,
              rating: ride.driver.rating,
              totalRides: 0,
              latitude: driverLocation.latitude,
              longitude: driverLocation.longitude,
              distanceKm: 0,
            }]}
          />
        )}

        {/* Route to pickup (when driver is on the way) */}
        {showRouteToPickup && driverLocation && (
          <RouteDisplay
            start={driverLocation}
            end={pickup}
            color="#3b82f6"
            dashArray="10, 10"
          />
        )}

        {/* Route to dropoff (during ride) */}
        {showRouteToDropoff && (
          <RouteDisplay start={pickup} end={dropoff} />
        )}
      </MapView>

      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 p-4">
        <button
          onClick={() => navigate('/rider')}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md"
        >
          <ArrowLeft className="h-5 w-5 text-gray-700" />
        </button>
      </div>

      {/* Bottom panel */}
      <div className="absolute bottom-0 left-0 right-0 z-10 bg-white rounded-t-3xl shadow-2xl">
        <div className="px-4 py-6 space-y-4">
          {/* Status indicator */}
          <div className="text-center">
            <RideStatusIndicator status={ride.status} className="justify-center mb-2" />
            <h2 className="text-xl font-semibold text-gray-900">{statusInfo.title}</h2>
            <p className="text-sm text-gray-600">{statusInfo.subtitle}</p>
          </div>

          {/* Searching animation for REQUESTED status */}
          {ride.status === 'REQUESTED' && (
            <div className="flex justify-center py-4">
              <div className="relative">
                <div className="h-16 w-16 rounded-full border-4 border-primary-200 animate-ping absolute" />
                <div className="h-16 w-16 rounded-full bg-primary-100 flex items-center justify-center">
                  <Navigation className="h-8 w-8 text-primary-600" />
                </div>
              </div>
            </div>
          )}

          {/* Driver info */}
          {ride.driver && ride.status !== 'REQUESTED' && (
            <DriverInfoCard driver={ride.driver} compact />
          )}

          {/* Ride info */}
          <Card className="p-3 bg-gray-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1 text-gray-600">
                  <Clock className="h-4 w-4" />
                  <span>{ride.durationMinutes} min</span>
                </div>
                <div className="flex items-center gap-1 text-gray-600">
                  <MapPin className="h-4 w-4" />
                  <span>{ride.distanceKm.toFixed(1)} km</span>
                </div>
              </div>
              <div className="text-lg font-semibold text-gray-900">
                {formatCurrency(ride.fare)}
              </div>
            </div>
          </Card>

          {/* Payment UI for completed rides */}
          {showPaymentUI && (
            <Card className="p-4 bg-primary-50 border border-primary-200">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-primary-600" />
                    <span className="font-medium text-gray-900">Payment Required</span>
                  </div>
                  <span className="text-xl font-bold text-primary-600">
                    {formatCurrency(ride.fare)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Wallet className="h-4 w-4" />
                    <span>Wallet Balance</span>
                  </div>
                  <span className={`font-medium ${hasInsufficientBalance ? 'text-red-600' : 'text-green-600'}`}>
                    {walletBalance !== undefined ? formatCurrency(walletBalance) : 'Loading...'}
                  </span>
                </div>

                {hasInsufficientBalance && (
                  <p className="text-sm text-red-600">
                    Insufficient balance. Please add money to your wallet.
                  </p>
                )}

                <Button
                  variant="primary"
                  fullWidth
                  onClick={handlePayRide}
                  isLoading={payRide.isPending}
                  disabled={hasInsufficientBalance}
                  leftIcon={<CreditCard className="h-5 w-5" />}
                >
                  Pay {formatCurrency(ride.fare)}
                </Button>
              </div>
            </Card>
          )}

          {/* Payment completed message */}
          {paymentCompleted && (
            <Card className="p-4 bg-green-50 border border-green-200">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <div>
                  <h3 className="font-medium text-green-900">Payment Completed</h3>
                  <p className="text-sm text-green-700">
                    {formatCurrency(ride.fare)} has been deducted from your wallet.
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            {canCancel && (
              <Button
                variant="outline"
                fullWidth
                onClick={() => setShowCancelModal(true)}
                leftIcon={<X className="h-5 w-5" />}
              >
                Cancel Ride
              </Button>
            )}
            {ride.driver && !showPaymentUI && !paymentCompleted && (
              <Button
                variant="primary"
                fullWidth
                onClick={() => window.location.href = `tel:${ride.driver?.phone}`}
                leftIcon={<Phone className="h-5 w-5" />}
              >
                Call Driver
              </Button>
            )}
            {paymentCompleted && (
              <Button
                variant="primary"
                fullWidth
                onClick={() => navigate('/rider')}
              >
                Back to Home
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Cancel Modal */}
      <Modal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        title="Cancel Ride"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Are you sure you want to cancel this ride? A cancellation fee may apply.
          </p>
          <textarea
            placeholder="Reason for cancellation (optional)"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            rows={3}
          />
          <div className="flex gap-3">
            <Button
              variant="outline"
              fullWidth
              onClick={() => setShowCancelModal(false)}
            >
              Keep Ride
            </Button>
            <Button
              variant="danger"
              fullWidth
              isLoading={cancelRide.isPending}
              onClick={handleCancelRide}
            >
              Cancel Ride
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
