/**
 * Map Marker Components
 * Custom markers for pickup, dropoff, current location, and drivers
 */

import { Marker, Popup, Circle } from 'react-leaflet'
import L from 'leaflet'
import type { Coordinates } from '@/types/api.types'
import type { NearbyDriver } from '@/types/driver.types'

// Create custom icons using divIcon for styling flexibility
const createIcon = (color: string, icon: string, size: number = 40) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        width: ${size}px;
        height: ${size}px;
        background: ${color};
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 8px rgba(0,0,0,0.3);
        border: 3px solid white;
      ">
        <span style="
          transform: rotate(45deg);
          font-size: ${size * 0.45}px;
        ">${icon}</span>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  })
}

// Current location icon (blue circle with pulse)
const currentLocationIcon = L.divIcon({
  className: 'current-location-marker',
  html: `
    <div style="position: relative;">
      <div style="
        width: 20px;
        height: 20px;
        background: #3b82f6;
        border-radius: 50%;
        border: 4px solid white;
        box-shadow: 0 2px 8px rgba(59, 130, 246, 0.5);
      "></div>
      <div style="
        position: absolute;
        top: -10px;
        left: -10px;
        width: 40px;
        height: 40px;
        background: rgba(59, 130, 246, 0.2);
        border-radius: 50%;
        animation: pulse 2s ease-out infinite;
      "></div>
    </div>
    <style>
      @keyframes pulse {
        0% { transform: scale(1); opacity: 1; }
        100% { transform: scale(2); opacity: 0; }
      }
    </style>
  `,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
})

// Pickup marker icon (green)
const pickupIcon = createIcon('#22c55e', '📍', 44)

// Dropoff marker icon (red)
const dropoffIcon = createIcon('#ef4444', '🎯', 44)

// Driver/car icon
const createCarIcon = (rotation: number = 0) =>
  L.divIcon({
    className: 'driver-marker',
    html: `
      <div style="
        width: 36px;
        height: 36px;
        background: white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        transform: rotate(${rotation}deg);
      ">
        <span style="font-size: 22px;">🚗</span>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  })

// Current Location Marker
interface CurrentLocationMarkerProps {
  position: Coordinates
  accuracy?: number
  showAccuracyCircle?: boolean
}

export function CurrentLocationMarker({
  position,
  accuracy,
  showAccuracyCircle = false,
}: CurrentLocationMarkerProps) {
  return (
    <>
      <Marker
        position={[position.latitude, position.longitude]}
        icon={currentLocationIcon}
      >
        <Popup>
          <div className="text-center">
            <strong>You are here</strong>
            {accuracy && (
              <p className="text-xs text-gray-500">
                Accuracy: ~{Math.round(accuracy)}m
              </p>
            )}
          </div>
        </Popup>
      </Marker>
      {showAccuracyCircle && accuracy && (
        <Circle
          center={[position.latitude, position.longitude]}
          radius={accuracy}
          pathOptions={{
            color: '#3b82f6',
            fillColor: '#3b82f6',
            fillOpacity: 0.1,
            weight: 1,
          }}
        />
      )}
    </>
  )
}

// Pickup Marker
interface PickupMarkerProps {
  position: Coordinates
  address?: string
}

export function PickupMarker({ position, address }: PickupMarkerProps) {
  return (
    <Marker position={[position.latitude, position.longitude]} icon={pickupIcon}>
      <Popup>
        <div className="min-w-[150px]">
          <strong className="text-green-600">Pickup Location</strong>
          {address && <p className="text-sm text-gray-600 mt-1">{address}</p>}
        </div>
      </Popup>
    </Marker>
  )
}

// Dropoff Marker
interface DropoffMarkerProps {
  position: Coordinates
  address?: string
}

export function DropoffMarker({ position, address }: DropoffMarkerProps) {
  return (
    <Marker position={[position.latitude, position.longitude]} icon={dropoffIcon}>
      <Popup>
        <div className="min-w-[150px]">
          <strong className="text-red-600">Dropoff Location</strong>
          {address && <p className="text-sm text-gray-600 mt-1">{address}</p>}
        </div>
      </Popup>
    </Marker>
  )
}

// Driver Marker
interface DriverMarkerProps {
  driver: NearbyDriver
  onClick?: (driver: NearbyDriver) => void
}

export function DriverMarker({ driver, onClick }: DriverMarkerProps) {
  return (
    <Marker
      position={[driver.latitude, driver.longitude]}
      icon={createCarIcon()}
      eventHandlers={{
        click: () => onClick?.(driver),
      }}
    >
      <Popup>
        <div className="min-w-[180px]">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">🚗</span>
            <div>
              <strong>{driver.vehicleModel}</strong>
              <div className="flex items-center gap-1 text-sm text-gray-600">
                <span>⭐</span>
                <span>{driver.rating.toFixed(1)}</span>
              </div>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            <p>{driver.vehicleType}</p>
            <p className="font-mono">{driver.vehicleNumber}</p>
          </div>
          <div className="mt-2 text-xs text-gray-500">
            {driver.distanceKm.toFixed(1)} km away
          </div>
        </div>
      </Popup>
    </Marker>
  )
}

// Multiple Drivers
interface DriversLayerProps {
  drivers: NearbyDriver[]
  onDriverClick?: (driver: NearbyDriver) => void
}

export function DriversLayer({ drivers, onDriverClick }: DriversLayerProps) {
  return (
    <>
      {drivers.map((driver) => (
        <DriverMarker
          key={driver.driverId}
          driver={driver}
          onClick={onDriverClick}
        />
      ))}
    </>
  )
}
