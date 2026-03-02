/**
 * Routing Service
 * Handles route calculation using OSRM (Open Source Routing Machine)
 * FREE - No API key required
 */

import { OSRM_CONFIG } from '@/utils/constants'
import type { Coordinates } from '@/types/api.types'

export interface RouteResult {
  distance: number // in meters
  duration: number // in seconds
  distanceKm: number
  durationMinutes: number
  coordinates: Coordinates[]
  summary: string
}

export interface RouteStep {
  instruction: string
  distance: number
  duration: number
  name: string
}

/**
 * Get route between two points
 */
export async function getRoute(
  start: Coordinates,
  end: Coordinates,
  options: {
    alternatives?: boolean
    steps?: boolean
    overview?: 'full' | 'simplified' | 'false'
  } = {}
): Promise<RouteResult | null> {
  const { alternatives = false, steps = false, overview = 'full' } = options

  try {
    const coordinates = `${start.longitude},${start.latitude};${end.longitude},${end.latitude}`

    const params = new URLSearchParams({
      overview,
      geometries: 'geojson',
      alternatives: alternatives.toString(),
      steps: steps.toString(),
    })

    const response = await fetch(
      `${OSRM_CONFIG.BASE_URL}/route/v1/driving/${coordinates}?${params}`
    )

    if (!response.ok) {
      throw new Error('Routing request failed')
    }

    const data = await response.json()

    if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
      return null
    }

    const route = data.routes[0]

    // Convert GeoJSON coordinates [lon, lat] to our format {latitude, longitude}
    const routeCoordinates: Coordinates[] = route.geometry.coordinates.map(
      ([lon, lat]: [number, number]) => ({
        latitude: lat,
        longitude: lon,
      })
    )

    return {
      distance: route.distance,
      duration: route.duration,
      distanceKm: route.distance / 1000,
      durationMinutes: route.duration / 60,
      coordinates: routeCoordinates,
      summary: route.legs?.[0]?.summary || '',
    }
  } catch (error) {
    console.error('Routing error:', error)
    return null
  }
}

/**
 * Get route with turn-by-turn directions
 */
export async function getRouteWithDirections(
  start: Coordinates,
  end: Coordinates
): Promise<{ route: RouteResult; steps: RouteStep[] } | null> {
  try {
    const coordinates = `${start.longitude},${start.latitude};${end.longitude},${end.latitude}`

    const params = new URLSearchParams({
      overview: 'full',
      geometries: 'geojson',
      steps: 'true',
    })

    const response = await fetch(
      `${OSRM_CONFIG.BASE_URL}/route/v1/driving/${coordinates}?${params}`
    )

    if (!response.ok) {
      throw new Error('Routing request failed')
    }

    const data = await response.json()

    if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
      return null
    }

    const routeData = data.routes[0]

    const routeCoordinates: Coordinates[] = routeData.geometry.coordinates.map(
      ([lon, lat]: [number, number]) => ({
        latitude: lat,
        longitude: lon,
      })
    )

    const route: RouteResult = {
      distance: routeData.distance,
      duration: routeData.duration,
      distanceKm: routeData.distance / 1000,
      durationMinutes: routeData.duration / 60,
      coordinates: routeCoordinates,
      summary: routeData.legs?.[0]?.summary || '',
    }

    const steps: RouteStep[] = routeData.legs?.[0]?.steps?.map((step: any) => ({
      instruction: step.maneuver?.instruction || '',
      distance: step.distance,
      duration: step.duration,
      name: step.name || '',
    })) || []

    return { route, steps }
  } catch (error) {
    console.error('Routing with directions error:', error)
    return null
  }
}

/**
 * Calculate estimated fare based on distance and duration
 * This matches the backend VehicleType enum pricing
 */
export function calculateFare(
  distanceKm: number,
  durationMinutes: number,
  vehicleType: 'BIKE' | 'AUTO' | 'MINI' | 'SEDAN' | 'SUV'
): number {
  // Pricing matches backend VehicleType enum exactly
  const pricing = {
    BIKE: { baseFare: 10, perKm: 8, perMinute: 1 },
    AUTO: { baseFare: 20, perKm: 12, perMinute: 1.5 },
    MINI: { baseFare: 30, perKm: 15, perMinute: 2 },
    SEDAN: { baseFare: 40, perKm: 18, perMinute: 2.5 },
    SUV: { baseFare: 50, perKm: 22, perMinute: 3 },
  }

  const { baseFare, perKm, perMinute } = pricing[vehicleType]

  const distanceFare = distanceKm * perKm
  const timeFare = durationMinutes * perMinute
  const totalFare = baseFare + distanceFare + timeFare

  // Round to nearest integer
  return Math.round(totalFare)
}

/**
 * Format duration for display
 */
export function formatRouteDuration(minutes: number): string {
  if (minutes < 1) {
    return '< 1 min'
  }
  if (minutes < 60) {
    return `${Math.round(minutes)} min`
  }
  const hours = Math.floor(minutes / 60)
  const mins = Math.round(minutes % 60)
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
}

/**
 * Format distance for display
 */
export function formatRouteDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`
  }
  return `${km.toFixed(1)} km`
}
