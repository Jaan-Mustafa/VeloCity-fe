/**
 * useGeolocation Hook
 * Custom hook for accessing browser geolocation API
 */

import { useState, useEffect, useCallback } from 'react'
import type { Coordinates } from '@/types/api.types'

interface GeolocationState {
  coordinates: Coordinates | null
  error: string | null
  isLoading: boolean
  isSupported: boolean
  timestamp: number | null
}

interface UseGeolocationOptions {
  enableHighAccuracy?: boolean
  timeout?: number
  maximumAge?: number
  watchPosition?: boolean
}

const defaultOptions: UseGeolocationOptions = {
  enableHighAccuracy: true,
  timeout: 10000,
  maximumAge: 0,
  watchPosition: false,
}

export function useGeolocation(options: UseGeolocationOptions = {}) {
  const { enableHighAccuracy, timeout, maximumAge, watchPosition } = {
    ...defaultOptions,
    ...options,
  }

  const [state, setState] = useState<GeolocationState>({
    coordinates: null,
    error: null,
    isLoading: true,
    isSupported: typeof navigator !== 'undefined' && 'geolocation' in navigator,
    timestamp: null,
  })

  // Success callback
  const onSuccess = useCallback((position: GeolocationPosition) => {
    setState({
      coordinates: {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      },
      error: null,
      isLoading: false,
      isSupported: true,
      timestamp: position.timestamp,
    })
  }, [])

  // Error callback
  const onError = useCallback((error: GeolocationPositionError) => {
    let errorMessage: string

    switch (error.code) {
      case error.PERMISSION_DENIED:
        errorMessage = 'Location permission denied. Please enable location access.'
        break
      case error.POSITION_UNAVAILABLE:
        errorMessage = 'Location information unavailable.'
        break
      case error.TIMEOUT:
        errorMessage = 'Location request timed out.'
        break
      default:
        errorMessage = 'An unknown error occurred.'
    }

    setState((prev) => ({
      ...prev,
      error: errorMessage,
      isLoading: false,
    }))
  }, [])

  // Get current position
  const getCurrentPosition = useCallback(() => {
    if (!state.isSupported) {
      setState((prev) => ({
        ...prev,
        error: 'Geolocation is not supported by your browser.',
        isLoading: false,
      }))
      return
    }

    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    navigator.geolocation.getCurrentPosition(onSuccess, onError, {
      enableHighAccuracy,
      timeout,
      maximumAge,
    })
  }, [state.isSupported, onSuccess, onError, enableHighAccuracy, timeout, maximumAge])

  // Effect for initial position and watch
  useEffect(() => {
    if (!state.isSupported) {
      setState((prev) => ({
        ...prev,
        error: 'Geolocation is not supported by your browser.',
        isLoading: false,
      }))
      return
    }

    // Get initial position
    getCurrentPosition()

    // Set up watch if enabled
    let watchId: number | undefined

    if (watchPosition) {
      watchId = navigator.geolocation.watchPosition(onSuccess, onError, {
        enableHighAccuracy,
        timeout,
        maximumAge,
      })
    }

    // Cleanup
    return () => {
      if (watchId !== undefined) {
        navigator.geolocation.clearWatch(watchId)
      }
    }
  }, []) // Only run on mount

  // Manual refresh function
  const refresh = useCallback(() => {
    getCurrentPosition()
  }, [getCurrentPosition])

  return {
    ...state,
    refresh,
    getCurrentPosition,
  }
}

/**
 * Hook to watch position continuously
 */
export function useWatchPosition(options: Omit<UseGeolocationOptions, 'watchPosition'> = {}) {
  return useGeolocation({ ...options, watchPosition: true })
}
