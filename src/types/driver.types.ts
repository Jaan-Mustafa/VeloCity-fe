/**
 * Driver Types
 * Matches backend velocity-driver-service DTOs
 */

export type DriverStatus = 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED'
export type VehicleType = 'BIKE' | 'AUTO' | 'MINI' | 'SEDAN' | 'SUV'

export interface Driver {
  id: number
  userId: number
  licenseNumber: string
  vehicleModel: string
  vehicleNumber: string
  vehicleType: VehicleType
  rating: number
  totalRides: number
  isAvailable: boolean
  status: DriverStatus
  latitude: number | null
  longitude: number | null
  createdAt: string
  updatedAt: string
}

export interface RegisterDriverRequest {
  userId: number
  licenseNumber: string
  vehicleModel: string
  vehicleNumber: string
  vehicleType: VehicleType
}

export interface UpdateLocationRequest {
  latitude: number
  longitude: number
}

export interface UpdateAvailabilityRequest {
  isAvailable: boolean
}

export interface NearbyDriverRequest {
  latitude: number
  longitude: number
  radiusKm?: number
  vehicleType?: VehicleType
}

export interface NearbyDriver {
  driverId: number
  vehicleModel: string
  vehicleNumber: string
  vehicleType: VehicleType
  rating: number
  totalRides: number
  latitude: number
  longitude: number
  distanceKm: number
}
