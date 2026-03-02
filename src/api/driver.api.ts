/**
 * Driver API Service
 * Endpoints for driver management and location tracking
 * Uses Driver Service on port 8082
 */

import { driverServiceClient } from './client'
import type { ApiResponse } from '@/types/api.types'
import type {
  Driver,
  RegisterDriverRequest,
  UpdateLocationRequest,
  UpdateAvailabilityRequest,
  NearbyDriverRequest,
  NearbyDriver,
} from '@/types/driver.types'

export const driverApi = {
  /**
   * Register as a driver
   * POST /api/drivers/register
   */
  register: (data: RegisterDriverRequest) =>
    driverServiceClient.post<ApiResponse<Driver>>('/api/drivers/register', data),

  /**
   * Get driver profile by driver ID
   * GET /api/drivers/{driverId}
   */
  getProfile: (driverId: number) =>
    driverServiceClient.get<ApiResponse<Driver>>(`/api/drivers/${driverId}`),

  /**
   * Get driver profile by user ID
   * GET /api/drivers/user/{userId}
   */
  getProfileByUserId: (userId: number) =>
    driverServiceClient.get<ApiResponse<Driver>>(`/api/drivers/user/${userId}`),

  /**
   * Update driver availability status
   * PUT /api/drivers/{driverId}/availability
   */
  updateAvailability: (driverId: number, data: UpdateAvailabilityRequest) =>
    driverServiceClient.put<ApiResponse<Driver>>(
      `/api/drivers/${driverId}/availability`,
      data
    ),

  /**
   * Update driver location
   * POST /api/drivers/{driverId}/location
   */
  updateLocation: (driverId: number, data: UpdateLocationRequest) =>
    driverServiceClient.post<ApiResponse<void>>(
      `/api/drivers/${driverId}/location`,
      data
    ),

  /**
   * Find nearby available drivers
   * POST /api/drivers/nearby
   */
  findNearby: (data: NearbyDriverRequest) =>
    driverServiceClient.post<ApiResponse<NearbyDriver[]>>('/api/drivers/nearby', data),
}
