/**
 * Rider Home Page
 * Main page for riders to book rides with map integration
 */

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Menu,
  Bell,
  Car,
  ArrowRight,
  Clock,
  Wallet,
  ChevronUp,
  ChevronDown,
  Loader2,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { MapView } from '@/components/map/MapView'
import {
  CurrentLocationMarker,
  PickupMarker,
  DropoffMarker,
  DriversLayer,
} from '@/components/map/MapMarkers'
import { LocationSearch } from '@/components/map/LocationSearch'
import { RouteDisplay } from '@/components/map/RouteDisplay'
import { Button } from '@/components/common/Button'
import { Avatar } from '@/components/common/Avatar'

import { useGeolocation } from '@/hooks/useGeolocation'
import { useLocationStore } from '@/store/locationStore'
import { useAuthStore } from '@/store/authStore'
import { reverseGeocode } from '@/services/location.service'
import { calculateFare, type RouteResult } from '@/services/routing.service'
import { driverApi, rideApi } from '@/api'
import { formatCurrency } from '@/utils/formatters'
import { cn } from '@/utils/cn'
import { Sidebar } from '@/components/layout/Sidebar'

import type { Location } from '@/types/api.types'
import type { NearbyDriver, VehicleType } from '@/types/driver.types'

// Vehicle type options (matches backend VehicleType enum)
const vehicleOptions: { type: VehicleType; name: string; icon: string; description: string }[] = [
  { type: 'BIKE', name: 'Bike', icon: '🏍️', description: 'Quick rides, 1 passenger' },
  { type: 'AUTO', name: 'Auto', icon: '🛺', description: 'Affordable, 3 passengers' },
  { type: 'MINI', name: 'Mini', icon: '🚗', description: 'Compact, 4 passengers' },
  { type: 'SEDAN', name: 'Sedan', icon: '🚘', description: 'Comfortable, 4 passengers' },
  { type: 'SUV', name: 'SUV', icon: '🚙', description: 'Spacious, 6 passengers' },
]

export function RiderHomePage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { coordinates: currentLocation } = useGeolocation()

  // Location store
  const { pickup, dropoff, setPickup, setDropoff } = useLocationStore()

  // Local state
  const [nearbyDrivers, setNearbyDrivers] = useState<NearbyDriver[]>([])
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleType>('SEDAN')
  const [routeInfo, setRouteInfo] = useState<RouteResult | null>(null)
  const [isPanelExpanded, setIsPanelExpanded] = useState(true)
  const [isLoadingDrivers, setIsLoadingDrivers] = useState(false)
  const [isRequestingRide, setIsRequestingRide] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  // Set current location as pickup on initial load
  useEffect(() => {
    async function setInitialPickup() {
      if (currentLocation && !pickup) {
        const address = await reverseGeocode(currentLocation.latitude, currentLocation.longitude)
        if (address) {
          setPickup({
            latitude: currentLocation.latitude,
            longitude: currentLocation.longitude,
            address: address.name || address.displayName.split(',')[0],
          })
        }
      }
    }
    setInitialPickup()
  }, [currentLocation])

  // Fetch nearby drivers when pickup location changes
  useEffect(() => {
    async function fetchNearbyDrivers() {
      if (!pickup) return

      setIsLoadingDrivers(true)
      try {
        const response = await driverApi.findNearby({
          latitude: pickup.latitude,
          longitude: pickup.longitude,
          radiusKm: 5,
        })
        setNearbyDrivers(response.data.data || [])
      } catch (error) {
        console.error('Failed to fetch nearby drivers:', error)
      } finally {
        setIsLoadingDrivers(false)
      }
    }

    fetchNearbyDrivers()
  }, [pickup?.latitude, pickup?.longitude])

  // Handle using current location
  const handleUseCurrentLocation = async (type: 'pickup' | 'dropoff') => {
    if (!currentLocation) {
      toast.error('Unable to get your location')
      return
    }

    const address = await reverseGeocode(currentLocation.latitude, currentLocation.longitude)
    const location: Location = {
      latitude: currentLocation.latitude,
      longitude: currentLocation.longitude,
      address: address?.name || 'Current Location',
    }

    if (type === 'pickup') {
      setPickup(location)
    } else {
      setDropoff(location)
    }
  }

  // Handle route calculated
  const handleRouteCalculated = (route: RouteResult) => {
    setRouteInfo(route)
  }

  // Calculate fare for each vehicle type
  const getFareForVehicle = (type: VehicleType) => {
    if (!routeInfo) return null
    return calculateFare(routeInfo.distanceKm, routeInfo.durationMinutes, type)
  }

  // Request ride
  const handleRequestRide = async () => {
    if (!pickup || !dropoff) {
      toast.error('Please select pickup and dropoff locations')
      return
    }

    setIsRequestingRide(true)
    try {
      const response = await rideApi.requestRide({
        pickupLatitude: pickup.latitude,
        pickupLongitude: pickup.longitude,
        pickupAddress: pickup.address || '',
        dropoffLatitude: dropoff.latitude,
        dropoffLongitude: dropoff.longitude,
        dropoffAddress: dropoff.address || '',
        vehicleType: selectedVehicle,
      })

      toast.success('Ride requested! Finding a driver...')
      // Navigate to ride tracking page
      navigate(`/rider/ride/${response.data.data.id}`)
    } catch (error) {
      toast.error('Failed to request ride. Please try again.')
    } finally {
      setIsRequestingRide(false)
    }
  }

  // Map bounds for fitting route
  const mapBounds = pickup && dropoff ? [pickup, dropoff] : undefined

  return (
    <div className="relative h-screen w-full overflow-hidden">
      {/* Map */}
      <MapView
        center={currentLocation || undefined}
        fitBounds={mapBounds}
        className="absolute inset-0"
      >
        {/* Current location marker */}
        {currentLocation && (
          <CurrentLocationMarker position={currentLocation} showAccuracyCircle />
        )}

        {/* Pickup marker */}
        {pickup && <PickupMarker position={pickup} address={pickup.address} />}

        {/* Dropoff marker */}
        {dropoff && <DropoffMarker position={dropoff} address={dropoff.address} />}

        {/* Route */}
        {pickup && dropoff && (
          <RouteDisplay
            start={pickup}
            end={dropoff}
            onRouteCalculated={handleRouteCalculated}
          />
        )}

        {/* Nearby drivers */}
        {nearbyDrivers.length > 0 && !dropoff && (
          <DriversLayer drivers={nearbyDrivers} />
        )}
      </MapView>

      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 p-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md hover:bg-gray-50"
          >
            <Menu className="h-5 w-5 text-gray-700" />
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
              <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center">
                2
              </span>
            </button>
            <button onClick={() => navigate('/profile')}>
              <Avatar size="md" name={user?.name} src={user?.profileImageUrl || undefined} />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Panel */}
      <div
        className={cn(
          'absolute bottom-0 left-0 right-0 z-10 bg-white rounded-t-3xl shadow-2xl transition-all duration-300',
          isPanelExpanded ? 'max-h-[70vh]' : 'max-h-[180px]'
        )}
      >
        {/* Drag handle */}
        <button
          className="flex w-full items-center justify-center py-2"
          onClick={() => setIsPanelExpanded(!isPanelExpanded)}
        >
          {isPanelExpanded ? (
            <ChevronDown className="h-6 w-6 text-gray-400" />
          ) : (
            <ChevronUp className="h-6 w-6 text-gray-400" />
          )}
        </button>

        <div className="px-4 pb-6 space-y-4 overflow-y-auto max-h-[calc(70vh-50px)]">
          {/* Location inputs */}
          <div className="space-y-3">
            <LocationSearch
              placeholder="Pickup location"
              value={pickup}
              onSelect={setPickup}
              onClear={() => setPickup(null)}
              onUseCurrentLocation={() => handleUseCurrentLocation('pickup')}
              showCurrentLocationOption
              variant="pickup"
            />

            <LocationSearch
              placeholder="Where to?"
              value={dropoff}
              onSelect={setDropoff}
              onClear={() => {
                setDropoff(null)
                setRouteInfo(null)
              }}
              variant="dropoff"
            />
          </div>

          {/* Route info */}
          {routeInfo && (
            <div className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1 text-gray-600">
                  <Clock className="h-4 w-4" />
                  <span>{Math.round(routeInfo.durationMinutes)} min</span>
                </div>
                <div className="flex items-center gap-1 text-gray-600">
                  <ArrowRight className="h-4 w-4" />
                  <span>{routeInfo.distanceKm.toFixed(1)} km</span>
                </div>
              </div>
            </div>
          )}

          {/* Vehicle selection */}
          {isPanelExpanded && dropoff && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-gray-700">Choose ride</h3>
              <div className="space-y-2">
                {vehicleOptions.map((vehicle) => {
                  const fare = getFareForVehicle(vehicle.type)
                  return (
                    <button
                      key={vehicle.type}
                      onClick={() => setSelectedVehicle(vehicle.type)}
                      className={cn(
                        'flex w-full items-center justify-between p-3 rounded-xl border-2 transition-all',
                        selectedVehicle === vehicle.type
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{vehicle.icon}</span>
                        <div className="text-left">
                          <p className="font-medium text-gray-900">{vehicle.name}</p>
                          <p className="text-xs text-gray-500">{vehicle.description}</p>
                        </div>
                      </div>
                      {fare && (
                        <span className="text-lg font-semibold text-gray-900">
                          {formatCurrency(fare)}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Request ride button */}
          {dropoff && (
            <Button
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isRequestingRide}
              onClick={handleRequestRide}
              leftIcon={<Car className="h-5 w-5" />}
            >
              Request {vehicleOptions.find((v) => v.type === selectedVehicle)?.name}
            </Button>
          )}

          {/* Quick actions when no dropoff */}
          {!dropoff && isPanelExpanded && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-gray-700">Saved places</h3>
              <div className="grid grid-cols-2 gap-3">
                <button className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                    <span>🏠</span>
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-gray-900">Home</p>
                    <p className="text-xs text-gray-500">Add address</p>
                  </div>
                </button>
                <button className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100">
                    <span>💼</span>
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-gray-900">Work</p>
                    <p className="text-xs text-gray-500">Add address</p>
                  </div>
                </button>
              </div>

              {/* Nearby drivers count */}
              {nearbyDrivers.length > 0 && (
                <div className="flex items-center gap-2 py-2 text-sm text-gray-600">
                  <Car className="h-4 w-4" />
                  <span>{nearbyDrivers.length} drivers nearby</span>
                  {isLoadingDrivers && <Loader2 className="h-3 w-3 animate-spin" />}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
    </div>
  )
}
