/**
 * React Query hooks for Ride operations
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { rideApi } from '@/api'
import type { RideRequest, FareEstimateParams } from '@/types/ride.types'

// Query keys
export const rideKeys = {
  all: ['rides'] as const,
  active: () => [...rideKeys.all, 'active'] as const,
  history: (page: number, size: number) => [...rideKeys.all, 'history', { page, size }] as const,
  detail: (id: number) => [...rideKeys.all, 'detail', id] as const,
  status: (id: number) => [...rideKeys.all, 'status', id] as const,
}

/**
 * Get active ride
 * Returns null if no active ride (404 from backend)
 */
export function useActiveRide(options?: { enabled?: boolean; refetchInterval?: number }) {
  return useQuery({
    queryKey: rideKeys.active(),
    queryFn: async () => {
      try {
        const response = await rideApi.getActiveRide()
        return response.data.data
      } catch (error: any) {
        // 404 means no active ride - return null instead of throwing
        if (error?.response?.status === 404) {
          return null
        }
        throw error
      }
    },
    enabled: options?.enabled ?? true,
    refetchInterval: options?.refetchInterval ?? 5000, // Poll every 5 seconds
    retry: false, // Don't retry if no active ride
  })
}

/**
 * Get ride history with pagination
 */
export function useRideHistory(page: number = 0, size: number = 20) {
  return useQuery({
    queryKey: rideKeys.history(page, size),
    queryFn: async () => {
      const response = await rideApi.getRideHistory(page, size)
      return response.data.data
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

/**
 * Get ride by ID
 */
export function useRide(id: number, options?: { enabled?: boolean; refetchInterval?: number }) {
  return useQuery({
    queryKey: rideKeys.detail(id),
    queryFn: async () => {
      const response = await rideApi.getRideById(id)
      return response.data.data
    },
    enabled: options?.enabled ?? !!id,
    refetchInterval: options?.refetchInterval,
  })
}

/**
 * Get ride status
 */
export function useRideStatus(id: number, options?: { enabled?: boolean; refetchInterval?: number }) {
  return useQuery({
    queryKey: rideKeys.status(id),
    queryFn: async () => {
      const response = await rideApi.getRideStatus(id)
      return response.data.data
    },
    enabled: options?.enabled ?? !!id,
    refetchInterval: options?.refetchInterval ?? 3000, // Poll every 3 seconds
  })
}

/**
 * Request a new ride
 */
export function useRequestRide() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: RideRequest) => rideApi.requestRide(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: rideKeys.active() })
    },
  })
}

/**
 * Cancel a ride
 */
export function useCancelRide() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason?: string }) =>
      rideApi.cancelRide(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: rideKeys.active() })
      queryClient.invalidateQueries({ queryKey: rideKeys.all })
    },
  })
}

/**
 * Get fare estimate
 */
export function useFareEstimate() {
  return useMutation({
    mutationFn: (params: FareEstimateParams) => rideApi.estimateFare(params),
  })
}

/**
 * Pay for a completed ride
 */
export function usePayRide() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (rideId: number) => rideApi.payRide(rideId),
    onSuccess: (_, rideId) => {
      queryClient.invalidateQueries({ queryKey: rideKeys.detail(rideId) })
      queryClient.invalidateQueries({ queryKey: rideKeys.active() })
      // Invalidate wallet queries to refresh balance
      queryClient.invalidateQueries({ queryKey: ['wallet'] })
    },
  })
}
