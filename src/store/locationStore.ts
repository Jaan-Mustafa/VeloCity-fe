/**
 * Location Store
 * Manages location state for ride booking
 */

import { create } from 'zustand'
import type { Coordinates, Location } from '@/types/api.types'

interface LocationState {
  // Current user location
  currentLocation: Coordinates | null
  locationError: string | null
  isLocating: boolean

  // Ride locations
  pickup: Location | null
  dropoff: Location | null

  // Actions
  setCurrentLocation: (coords: Coordinates) => void
  setLocationError: (error: string | null) => void
  setIsLocating: (isLocating: boolean) => void
  setPickup: (location: Location | null) => void
  setDropoff: (location: Location | null) => void
  swapLocations: () => void
  clearLocations: () => void
}

export const useLocationStore = create<LocationState>((set, get) => ({
  // Initial state
  currentLocation: null,
  locationError: null,
  isLocating: false,
  pickup: null,
  dropoff: null,

  // Set current location from geolocation
  setCurrentLocation: (coords: Coordinates) => {
    set({
      currentLocation: coords,
      locationError: null,
      isLocating: false,
    })
  },

  // Set location error
  setLocationError: (error: string | null) => {
    set({
      locationError: error,
      isLocating: false,
    })
  },

  // Set locating state
  setIsLocating: (isLocating: boolean) => {
    set({ isLocating })
  },

  // Set pickup location
  setPickup: (location: Location | null) => {
    set({ pickup: location })
  },

  // Set dropoff location
  setDropoff: (location: Location | null) => {
    set({ dropoff: location })
  },

  // Swap pickup and dropoff
  swapLocations: () => {
    const { pickup, dropoff } = get()
    set({
      pickup: dropoff,
      dropoff: pickup,
    })
  },

  // Clear all ride locations
  clearLocations: () => {
    set({
      pickup: null,
      dropoff: null,
    })
  },
}))

// Selectors
export const selectCurrentLocation = (state: LocationState) => state.currentLocation
export const selectPickup = (state: LocationState) => state.pickup
export const selectDropoff = (state: LocationState) => state.dropoff
export const selectHasValidRoute = (state: LocationState) =>
  state.pickup !== null && state.dropoff !== null
