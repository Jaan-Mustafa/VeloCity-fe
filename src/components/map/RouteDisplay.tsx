/**
 * RouteDisplay Component
 * Shows route polyline between two points on the map
 */

import { useEffect, useState } from 'react'
import { Polyline, useMap } from 'react-leaflet'
import type { Coordinates } from '@/types/api.types'
import { getRoute, type RouteResult } from '@/services/routing.service'

interface RouteDisplayProps {
  start: Coordinates
  end: Coordinates
  color?: string
  weight?: number
  opacity?: number
  dashArray?: string
  onRouteCalculated?: (route: RouteResult) => void
  fitBounds?: boolean
}

export function RouteDisplay({
  start,
  end,
  color = '#3b82f6',
  weight = 5,
  opacity = 0.8,
  dashArray,
  onRouteCalculated,
  fitBounds = true,
}: RouteDisplayProps) {
  const [routeCoordinates, setRouteCoordinates] = useState<[number, number][]>([])
  const map = useMap()

  useEffect(() => {
    async function calculateRoute() {
      const route = await getRoute(start, end)

      if (route) {
        const coords = route.coordinates.map(
          (c) => [c.latitude, c.longitude] as [number, number]
        )
        setRouteCoordinates(coords)
        onRouteCalculated?.(route)

        // Fit map to show entire route (with safety check for map readiness)
        if (fitBounds && coords.length > 0) {
          try {
            // Use setTimeout to ensure map is fully initialized
            setTimeout(() => {
              if (map && map.getContainer()) {
                map.fitBounds(coords, { padding: [50, 50] })
              }
            }, 100)
          } catch (error) {
            console.warn('Could not fit bounds:', error)
          }
        }
      }
    }

    calculateRoute()
  }, [start.latitude, start.longitude, end.latitude, end.longitude])

  if (routeCoordinates.length === 0) {
    return null
  }

  return (
    <Polyline
      positions={routeCoordinates}
      pathOptions={{
        color,
        weight,
        opacity,
        dashArray,
        lineCap: 'round',
        lineJoin: 'round',
      }}
    />
  )
}

// Static route display (when coordinates are already known)
interface StaticRouteDisplayProps {
  coordinates: Coordinates[]
  color?: string
  weight?: number
  opacity?: number
  dashArray?: string
}

export function StaticRouteDisplay({
  coordinates,
  color = '#3b82f6',
  weight = 5,
  opacity = 0.8,
  dashArray,
}: StaticRouteDisplayProps) {
  const positions = coordinates.map(
    (c) => [c.latitude, c.longitude] as [number, number]
  )

  if (positions.length === 0) {
    return null
  }

  return (
    <Polyline
      positions={positions}
      pathOptions={{
        color,
        weight,
        opacity,
        dashArray,
        lineCap: 'round',
        lineJoin: 'round',
      }}
    />
  )
}

// Animated route (shows driver progress)
interface AnimatedRouteProps {
  fullRoute: Coordinates[]
  completedRoute: Coordinates[]
  remainingColor?: string
  completedColor?: string
}

export function AnimatedRoute({
  fullRoute,
  completedRoute,
  remainingColor = '#94a3b8',
  completedColor = '#3b82f6',
}: AnimatedRouteProps) {
  const fullPositions = fullRoute.map(
    (c) => [c.latitude, c.longitude] as [number, number]
  )
  const completedPositions = completedRoute.map(
    (c) => [c.latitude, c.longitude] as [number, number]
  )

  return (
    <>
      {/* Full route (gray) */}
      <Polyline
        positions={fullPositions}
        pathOptions={{
          color: remainingColor,
          weight: 4,
          opacity: 0.5,
          dashArray: '10, 10',
        }}
      />
      {/* Completed portion (blue) */}
      {completedPositions.length > 0 && (
        <Polyline
          positions={completedPositions}
          pathOptions={{
            color: completedColor,
            weight: 5,
            opacity: 0.9,
          }}
        />
      )}
    </>
  )
}
