/**
 * Ride Types
 * Matches backend velocity-ride-service DTOs
 */

import type { VehicleType } from './driver.types'

export type RideStatus =
  | 'REQUESTED'
  | 'ACCEPTED'
  | 'ARRIVED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED'

export interface RideRequest {
  pickupLatitude: number
  pickupLongitude: number
  pickupAddress: string
  dropoffLatitude: number
  dropoffLongitude: number
  dropoffAddress: string
  vehicleType: VehicleType
}

export interface DriverInfo {
  id: number
  name: string
  phone: string
  rating: number
  vehicleModel: string
  vehicleNumber: string
  profileImageUrl: string | null
  // Driver's current location (for real-time tracking)
  latitude: number | null
  longitude: number | null
}

export interface Ride {
  id: number
  userId: number
  driverId: number | null
  pickupLatitude: number
  pickupLongitude: number
  pickupAddress: string
  dropoffLatitude: number
  dropoffLongitude: number
  dropoffAddress: string
  status: RideStatus
  vehicleType: VehicleType
  fare: number
  distanceKm: number
  durationMinutes: number
  paymentStatus: PaymentStatus | null
  paidAt: string | null
  driver: DriverInfo | null
  requestedAt: string
  acceptedAt: string | null
  arrivedAt: string | null
  startedAt: string | null
  completedAt: string | null
  cancelledAt: string | null
  riderRating: number | null
  driverRating: number | null
}

export interface RideStatusResponse {
  id: number
  status: RideStatus
  driverLatitude: number | null
  driverLongitude: number | null
  estimatedArrivalMinutes: number | null
}

export interface FareEstimate {
  vehicleType: VehicleType
  distanceKm: number
  durationMinutes: number
  baseFare: number
  distanceFare: number
  timeFare: number
  totalFare: number
  currency: string
}

export interface FareEstimateParams {
  pickupLat: number
  pickupLon: number
  dropoffLat: number
  dropoffLon: number
  vehicleType: VehicleType
}
