/**
 * MapView Component
 * Main map component using React Leaflet with OpenStreetMap
 */

import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, useMap, ZoomControl } from 'react-leaflet'
import type { Map as LeafletMap } from 'leaflet'
import { MAP_CONFIG } from '@/utils/constants'
import type { Coordinates } from '@/types/api.types'
import { cn } from '@/utils/cn'

// Component to handle map center changes
function MapCenterUpdater({ center }: { center: Coordinates }) {
  const map = useMap()

  useEffect(() => {
    if (center) {
      map.setView([center.latitude, center.longitude], map.getZoom())
    }
  }, [center, map])

  return null
}

// Component to fit bounds to show all markers
function MapBoundsUpdater({
  bounds,
  padding = 50,
}: {
  bounds: Coordinates[] | null
  padding?: number
}) {
  const map = useMap()

  useEffect(() => {
    if (bounds && bounds.length >= 2) {
      const leafletBounds = bounds.map((coord) => [
        coord.latitude,
        coord.longitude,
      ] as [number, number])
      map.fitBounds(leafletBounds, { padding: [padding, padding] })
    }
  }, [bounds, map, padding])

  return null
}

export interface MapViewProps {
  center?: Coordinates
  zoom?: number
  className?: string
  children?: React.ReactNode
  fitBounds?: Coordinates[]
  showZoomControl?: boolean
  scrollWheelZoom?: boolean
  dragging?: boolean
  onMapReady?: (map: LeafletMap) => void
  onClick?: (coords: Coordinates) => void
}

export function MapView({
  center,
  zoom = MAP_CONFIG.DEFAULT_ZOOM,
  className,
  children,
  fitBounds,
  showZoomControl = true,
  scrollWheelZoom = true,
  dragging = true,
  onMapReady,
  onClick,
}: MapViewProps) {
  const mapRef = useRef<LeafletMap | null>(null)

  const defaultCenter = center || MAP_CONFIG.DEFAULT_CENTER

  return (
    <MapContainer
      center={[defaultCenter.latitude, defaultCenter.longitude]}
      zoom={zoom}
      minZoom={MAP_CONFIG.MIN_ZOOM}
      maxZoom={MAP_CONFIG.MAX_ZOOM}
      zoomControl={false}
      scrollWheelZoom={scrollWheelZoom}
      dragging={dragging}
      className={cn('h-full w-full', className)}
      ref={mapRef}
      whenReady={() => {
        if (mapRef.current && onMapReady) {
          onMapReady(mapRef.current)
        }
      }}
    >
      {/* OpenStreetMap Tiles - FREE */}
      <TileLayer
        attribution={MAP_CONFIG.ATTRIBUTION}
        url={MAP_CONFIG.TILE_URL}
      />

      {/* Zoom Control */}
      {showZoomControl && <ZoomControl position="bottomright" />}

      {/* Update center when prop changes */}
      {center && <MapCenterUpdater center={center} />}

      {/* Fit bounds to show all points */}
      {fitBounds && fitBounds.length >= 2 && (
        <MapBoundsUpdater bounds={fitBounds} />
      )}

      {/* Map click handler */}
      {onClick && <MapClickHandler onClick={onClick} />}

      {/* Children (markers, polylines, etc.) */}
      {children}
    </MapContainer>
  )
}

// Click handler component
function MapClickHandler({ onClick }: { onClick: (coords: Coordinates) => void }) {
  const map = useMap()

  useEffect(() => {
    const handleClick = (e: L.LeafletMouseEvent) => {
      onClick({
        latitude: e.latlng.lat,
        longitude: e.latlng.lng,
      })
    }

    map.on('click', handleClick)

    return () => {
      map.off('click', handleClick)
    }
  }, [map, onClick])

  return null
}

// Export additional map utilities
export { useMap } from 'react-leaflet'
