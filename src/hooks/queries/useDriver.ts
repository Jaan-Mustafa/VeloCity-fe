/**
 * React Query hooks for Driver operations
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { driverApi, rideApi } from '@/api'
import { useAuthStore } from '@/store/authStore'
import { rideKeys } from './useRides'
import type {
  RegisterDriverRequest,
  UpdateLocationRequest,
  UpdateAvailabilityRequest,
} from '@/types/driver.types'

// Query keys
export const driverKeys = {
  all: ['driver'] as const,
  profile: (userId: number) => [...driverKeys.all, 'profile', userId] as const,
  profileById: (driverId: number) => [...driverKeys.all, 'profileById', driverId] as const,
  incomingRides: () => [...driverKeys.all, 'incoming'] as const,
  activeRide: () => [...driverKeys.all, 'activeRide'] as const,
  earnings: (period: string) => [...driverKeys.all, 'earnings', period] as const,
}

/**
 * Get driver profile by user ID
 */
export function useDriverProfile() {
  const user = useAuthStore((state) => state.user)

  return useQuery({
    queryKey: driverKeys.profile(user?.id ?? 0),
    queryFn: async () => {
      if (!user?.id) throw new Error('No user')
      const response = await driverApi.getProfileByUserId(user.id)
      return response.data.data
    },
    enabled: !!user?.id && user?.role === 'DRIVER',
  })
}

/**
 * Get driver profile by driver ID
 */
export function useDriverById(driverId: number) {
  return useQuery({
    queryKey: driverKeys.profileById(driverId),
    queryFn: async () => {
      const response = await driverApi.getProfile(driverId)
      return response.data.data
    },
    enabled: !!driverId,
  })
}

/**
 * Register as a driver
 */
export function useRegisterDriver() {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)

  return useMutation({
    mutationFn: (data: Omit<RegisterDriverRequest, 'userId'>) => {
      if (!user?.id) throw new Error('No user')
      return driverApi.register({ ...data, userId: user.id })
    },
    onSuccess: () => {
      if (user?.id) {
        queryClient.invalidateQueries({ queryKey: driverKeys.profile(user.id) })
      }
    },
  })
}

/**
 * Update driver availability (online/offline toggle)
 */
export function useUpdateAvailability() {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)

  return useMutation({
    mutationFn: async ({ driverId, isAvailable }: { driverId: number; isAvailable: boolean }) => {
      const response = await driverApi.updateAvailability(driverId, { isAvailable })
      return response.data.data
    },
    onSuccess: () => {
      if (user?.id) {
        queryClient.invalidateQueries({ queryKey: driverKeys.profile(user.id) })
      }
    },
  })
}

/**
 * Update driver location
 */
export function useUpdateLocation() {
  return useMutation({
    mutationFn: ({ driverId, location }: { driverId: number; location: UpdateLocationRequest }) =>
      driverApi.updateLocation(driverId, location),
  })
}

/**
 * Get driver's active ride
 * @param driverId - The driver entity ID (not user ID)
 */
export function useDriverActiveRide(
  driverId: number | undefined,
  options?: { enabled?: boolean; refetchInterval?: number }
) {
  return useQuery({
    queryKey: [...driverKeys.activeRide(), driverId],
    queryFn: async () => {
      if (!driverId) return null
      try {
        const response = await rideApi.getDriverActiveRide(driverId)
        return response.data.data
      } catch (error: any) {
        // 404 means no active ride - return null instead of throwing
        if (error?.response?.status === 404) {
          return null
        }
        throw error
      }
    },
    enabled: (options?.enabled ?? true) && !!driverId,
    refetchInterval: options?.refetchInterval ?? 5000,
    retry: false,
  })
}

/**
 * Accept a ride (driver)
 */
export function useAcceptRide() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ rideId, driverId }: { rideId: number; driverId: number }) =>
      rideApi.acceptRide(rideId, driverId),
    onSuccess: (_, { rideId }) => {
      queryClient.invalidateQueries({ queryKey: driverKeys.activeRide() })
      queryClient.invalidateQueries({ queryKey: driverKeys.incomingRides() })
      queryClient.invalidateQueries({ queryKey: rideKeys.detail(rideId) })
    },
  })
}

/**
 * Mark driver arrived at pickup
 */
export function useMarkArrived() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ rideId, driverId }: { rideId: number; driverId: number }) =>
      rideApi.markDriverArrived(rideId, driverId),
    onSuccess: (_, { rideId }) => {
      queryClient.invalidateQueries({ queryKey: driverKeys.activeRide() })
      queryClient.invalidateQueries({ queryKey: rideKeys.detail(rideId) })
    },
  })
}

/**
 * Start a ride
 */
export function useStartRide() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ rideId, driverId }: { rideId: number; driverId: number }) =>
      rideApi.startRide(rideId, driverId),
    onSuccess: (_, { rideId }) => {
      queryClient.invalidateQueries({ queryKey: driverKeys.activeRide() })
      queryClient.invalidateQueries({ queryKey: rideKeys.detail(rideId) })
    },
  })
}

/**
 * Complete a ride
 */
export function useCompleteRide() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ rideId, driverId }: { rideId: number; driverId: number }) =>
      rideApi.completeRide(rideId, driverId),
    onSuccess: (_, { rideId }) => {
      queryClient.invalidateQueries({ queryKey: driverKeys.activeRide() })
      queryClient.invalidateQueries({ queryKey: driverKeys.all })
      queryClient.invalidateQueries({ queryKey: rideKeys.detail(rideId) })
    },
  })
}
