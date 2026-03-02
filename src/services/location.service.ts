/**
 * Location Service
 * Handles geocoding and reverse geocoding using Nominatim (OpenStreetMap)
 * FREE - No API key required
 */

import { NOMINATIM_CONFIG } from '@/utils/constants'

export interface GeocodingResult {
  placeId: string
  latitude: number
  longitude: number
  displayName: string
  name: string
  city?: string
  state?: string
  country?: string
  type: string
}

export interface ReverseGeocodingResult {
  displayName: string
  name: string
  road?: string
  city?: string
  state?: string
  country?: string
  postcode?: string
}

/**
 * Search for locations by address/query
 * Uses Nominatim API (OpenStreetMap)
 */
export async function searchLocations(
  query: string,
  options: {
    limit?: number
    countryCode?: string
    viewbox?: [number, number, number, number] // [minLon, minLat, maxLon, maxLat]
  } = {}
): Promise<GeocodingResult[]> {
  if (!query || query.length < 3) {
    return []
  }

  const { limit = 5, countryCode, viewbox } = options

  try {
    const params = new URLSearchParams({
      q: query,
      format: 'json',
      addressdetails: '1',
      limit: limit.toString(),
    })

    if (countryCode) {
      params.append('countrycodes', countryCode)
    }

    if (viewbox) {
      params.append('viewbox', viewbox.join(','))
      params.append('bounded', '1')
    }

    const response = await fetch(
      `${NOMINATIM_CONFIG.BASE_URL}/search?${params}`,
      {
        headers: {
          'User-Agent': NOMINATIM_CONFIG.USER_AGENT,
        },
      }
    )

    if (!response.ok) {
      throw new Error('Geocoding request failed')
    }

    const data = await response.json()

    return data.map((item: any) => ({
      placeId: item.place_id?.toString() || '',
      latitude: parseFloat(item.lat),
      longitude: parseFloat(item.lon),
      displayName: item.display_name,
      name: item.name || item.display_name.split(',')[0],
      city: item.address?.city || item.address?.town || item.address?.village,
      state: item.address?.state,
      country: item.address?.country,
      type: item.type,
    }))
  } catch (error) {
    console.error('Geocoding error:', error)
    return []
  }
}

/**
 * Get address from coordinates (reverse geocoding)
 */
export async function reverseGeocode(
  latitude: number,
  longitude: number
): Promise<ReverseGeocodingResult | null> {
  try {
    const params = new URLSearchParams({
      lat: latitude.toString(),
      lon: longitude.toString(),
      format: 'json',
      addressdetails: '1',
    })

    const response = await fetch(
      `${NOMINATIM_CONFIG.BASE_URL}/reverse?${params}`,
      {
        headers: {
          'User-Agent': NOMINATIM_CONFIG.USER_AGENT,
        },
      }
    )

    if (!response.ok) {
      throw new Error('Reverse geocoding request failed')
    }

    const data = await response.json()

    if (data.error) {
      return null
    }

    return {
      displayName: data.display_name,
      name: data.name || data.display_name.split(',')[0],
      road: data.address?.road,
      city: data.address?.city || data.address?.town || data.address?.village,
      state: data.address?.state,
      country: data.address?.country,
      postcode: data.address?.postcode,
    }
  } catch (error) {
    console.error('Reverse geocoding error:', error)
    return null
  }
}

/**
 * Get a shortened display name for an address
 */
export function getShortAddress(result: GeocodingResult | ReverseGeocodingResult): string {
  if ('name' in result && result.name) {
    if (result.city) {
      return `${result.name}, ${result.city}`
    }
    return result.name
  }
  return result.displayName.split(',').slice(0, 2).join(',')
}
