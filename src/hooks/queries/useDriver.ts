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
  pendingRides: (driverId: number) => [...driverKeys.all, 'pending', driverId] as const,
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
 * Get pending ride requests for a driver
 * Returns REQUESTED rides matching the driver's vehicle type
 * @param driverId - The driver entity ID (not user ID)
 */
export function usePendingRidesForDriver(
  driverId: number | undefined,
  options?: { enabled?: boolean; refetchInterval?: number }
) {
  return useQuery({
    queryKey: driverKeys.pendingRides(driverId ?? 0),
    queryFn: async () => {
      if (!driverId) return []
      try {
        const response = await rideApi.getPendingRidesForDriver(driverId)
        return response.data.data || []
      } catch (error: any) {
        console.error('Failed to fetch pending rides:', error)
        return []
      }
    },
    enabled: (options?.enabled ?? true) && !!driverId,
    refetchInterval: options?.refetchInterval ?? 5000, // Poll every 5 seconds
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

/**
 * Get driver's ride history
 */
export function useDriverRideHistory(page: number = 0, size: number = 20) {
  const user = useAuthStore((state) => state.user)
  const { data: driver } = useDriverProfile()

  return useQuery({
    queryKey: [...driverKeys.all, 'history', driver?.id, { page, size }],
    queryFn: async () => {
      if (!driver?.id) throw new Error('No driver')
      const response = await rideApi.getDriverRideHistory(driver.id, page, size)
      return response.data.data
    },
    enabled: !!driver?.id && user?.role === 'DRIVER',
  })
}
