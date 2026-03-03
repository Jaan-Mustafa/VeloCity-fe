/**
 * Ride API Service
 * Endpoints for ride booking and management
 * Uses Ride Service on port 8083
 */

import { rideServiceClient } from './client'
import type { ApiResponse, Page } from '@/types/api.types'
import type {
  Ride,
  RideRequest,
  RideStatusResponse,
  FareEstimate,
  FareEstimateParams,
} from '@/types/ride.types'

export const rideApi = {
  /**
   * Request a new ride
   * POST /api/rides/request
   */
  requestRide: (data: RideRequest) =>
    rideServiceClient.post<ApiResponse<Ride>>('/api/rides/request', data),

  /**
   * Get fare estimate
   * GET /api/rides/estimate
   */
  estimateFare: (params: FareEstimateParams) =>
    rideServiceClient.get<ApiResponse<FareEstimate>>('/api/rides/estimate', { params }),

  /**
   * Get ride by ID
   * GET /api/rides/{id}
   */
  getRideById: (id: number) =>
    rideServiceClient.get<ApiResponse<Ride>>(`/api/rides/${id}`),

  /**
   * Get user's ride history
   * GET /api/rides/history
   */
  getRideHistory: (page = 0, size = 20) =>
    rideServiceClient.get<ApiResponse<Page<Ride>>>('/api/rides/history', {
      params: { page, size },
    }),

  /**
   * Get user's active ride (as rider)
   * GET /api/rides/active
   */
  getActiveRide: () => rideServiceClient.get<ApiResponse<Ride>>('/api/rides/active'),

  /**
   * Get driver's active ride
   * GET /api/rides/driver/active
   * @param driverId - The driver entity ID (not user ID)
   */
  getDriverActiveRide: (driverId: number) =>
    rideServiceClient.get<ApiResponse<Ride>>('/api/rides/driver/active', {
      headers: { 'X-User-Id': driverId.toString() },
    }),

  /**
   * Get pending ride requests for a driver
   * GET /api/rides/driver/pending
   * @param driverId - The driver entity ID (not user ID)
   */
  getPendingRidesForDriver: (driverId: number) =>
    rideServiceClient.get<ApiResponse<Ride[]>>('/api/rides/driver/pending', {
      headers: { 'X-User-Id': driverId.toString() },
    }),

  /**
   * Cancel a ride
   * POST /api/rides/{id}/cancel
   */
  cancelRide: (id: number, reason?: string) =>
    rideServiceClient.post<ApiResponse<Ride>>(`/api/rides/${id}/cancel`, null, {
      params: { reason },
    }),

  /**
   * Get ride status (for polling)
   * GET /api/rides/{id}/status
   */
  getRideStatus: (id: number) =>
    rideServiceClient.get<ApiResponse<RideStatusResponse>>(`/api/rides/${id}/status`),

  // === Driver Actions (require driver entity ID) ===

  /**
   * Accept a ride (Driver)
   * POST /api/rides/{id}/accept
   * @param driverId - The driver entity ID (not user ID)
   */
  acceptRide: (id: number, driverId: number) =>
    rideServiceClient.post<ApiResponse<Ride>>(`/api/rides/${id}/accept`, null, {
      headers: { 'X-User-Id': driverId.toString() },
    }),

  /**
   * Mark driver arrived at pickup
   * POST /api/rides/{id}/driver-arrived
   * @param driverId - The driver entity ID (not user ID)
   */
  markDriverArrived: (id: number, driverId: number) =>
    rideServiceClient.post<ApiResponse<Ride>>(`/api/rides/${id}/driver-arrived`, null, {
      headers: { 'X-User-Id': driverId.toString() },
    }),

  /**
   * Start a ride
   * POST /api/rides/{id}/start
   * @param driverId - The driver entity ID (not user ID)
   */
  startRide: (id: number, driverId: number) =>
    rideServiceClient.post<ApiResponse<Ride>>(`/api/rides/${id}/start`, null, {
      headers: { 'X-User-Id': driverId.toString() },
    }),

  /**
   * Complete a ride
   * POST /api/rides/{id}/complete
   * @param driverId - The driver entity ID (not user ID)
   */
  completeRide: (id: number, driverId: number) =>
    rideServiceClient.post<ApiResponse<Ride>>(`/api/rides/${id}/complete`, null, {
      headers: { 'X-User-Id': driverId.toString() },
    }),

  /**
   * Pay for a completed ride
   * POST /api/rides/{id}/pay
   */
  payRide: (id: number) =>
    rideServiceClient.post<ApiResponse<Ride>>(`/api/rides/${id}/pay`),

  /**
   * Get driver's ride history
   * GET /api/rides/driver/history
   * @param driverId - The driver entity ID (not user ID)
   */
  getDriverRideHistory: (driverId: number, page = 0, size = 20) =>
    rideServiceClient.get<ApiResponse<Page<Ride>>>('/api/rides/driver/history', {
      params: { page, size },
      headers: { 'X-User-Id': driverId.toString() },
    }),
}
