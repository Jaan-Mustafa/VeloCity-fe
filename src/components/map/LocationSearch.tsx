/**
 * LocationSearch Component
 * Autocomplete search input for addresses using Nominatim
 */

import { useState, useEffect, useRef } from 'react'
import { MapPin, Search, X, Loader2, Navigation } from 'lucide-react'
import { useDebounce } from '@/hooks/useDebounce'
import { searchLocations, type GeocodingResult, getShortAddress } from '@/services/location.service'
import type { Location } from '@/types/api.types'
import { cn } from '@/utils/cn'

interface LocationSearchProps {
  label?: string
  placeholder?: string
  value?: Location | null
  onSelect: (location: Location) => void
  onClear?: () => void
  onUseCurrentLocation?: () => void
  showCurrentLocationOption?: boolean
  variant?: 'pickup' | 'dropoff' | 'default'
  disabled?: boolean
  className?: string
}

export function LocationSearch({
  label,
  placeholder = 'Search location...',
  value,
  onSelect,
  onClear,
  onUseCurrentLocation,
  showCurrentLocationOption = false,
  variant = 'default',
  disabled = false,
  className,
}: LocationSearchProps) {
  const [query, setQuery] = useState(value?.address || '')
  const [results, setResults] = useState<GeocodingResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [isFocused, setIsFocused] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const debouncedQuery = useDebounce(query, 400)

  // Colors based on variant
  const variantColors = {
    pickup: 'border-green-500 focus:ring-green-200',
    dropoff: 'border-red-500 focus:ring-red-200',
    default: 'border-gray-300 focus:ring-primary-200',
  }

  const dotColors = {
    pickup: 'bg-green-500',
    dropoff: 'bg-red-500',
    default: 'bg-primary-500',
  }

  // Search for locations when query changes
  useEffect(() => {
    async function search() {
      if (!debouncedQuery || debouncedQuery.length < 3) {
        setResults([])
        return
      }

      setIsLoading(true)
      try {
        const data = await searchLocations(debouncedQuery, {
          limit: 5,
          countryCode: 'in', // India - change as needed
        })
        setResults(data)
      } catch (error) {
        console.error('Search error:', error)
        setResults([])
      } finally {
        setIsLoading(false)
      }
    }

    search()
  }, [debouncedQuery])

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Update query when value changes externally
  useEffect(() => {
    if (value?.address) {
      setQuery(value.address)
    }
  }, [value])

  const handleSelect = (result: GeocodingResult) => {
    const location: Location = {
      latitude: result.latitude,
      longitude: result.longitude,
      address: getShortAddress(result),
    }
    setQuery(location.address || result.displayName)
    setIsOpen(false)
    onSelect(location)
  }

  const handleClear = () => {
    setQuery('')
    setResults([])
    onClear?.()
    inputRef.current?.focus()
  }

  const handleCurrentLocation = () => {
    setIsOpen(false)
    onUseCurrentLocation?.()
  }

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}

      <div className="relative">
        {/* Left icon/dot */}
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <div className={cn('h-3 w-3 rounded-full', dotColors[variant])} />
        </div>

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setIsOpen(true)
          }}
          onFocus={() => {
            setIsFocused(true)
            if (query.length >= 3 || showCurrentLocationOption) {
              setIsOpen(true)
            }
          }}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          disabled={disabled}
          className={cn(
            'w-full rounded-lg border bg-white py-3 pl-10 pr-10 text-sm',
            'transition-all duration-200 outline-none',
            'placeholder:text-gray-400',
            'disabled:bg-gray-100 disabled:cursor-not-allowed',
            isFocused ? variantColors[variant] : 'border-gray-300',
            isFocused && 'ring-2'
          )}
        />

        {/* Right icons */}
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 gap-1">
          {isLoading && (
            <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
          )}
          {query && !isLoading && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 text-gray-400 hover:text-gray-600 rounded"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          {!query && !isLoading && (
            <Search className="h-4 w-4 text-gray-400" />
          )}
        </div>
      </div>

      {/* Dropdown */}
      {isOpen && (results.length > 0 || showCurrentLocationOption) && (
        <div className="absolute z-50 mt-1 w-full rounded-lg border border-gray-200 bg-white shadow-lg">
          {/* Use Current Location option */}
          {showCurrentLocationOption && onUseCurrentLocation && (
            <button
              type="button"
              onClick={handleCurrentLocation}
              className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100">
                <Navigation className="h-4 w-4 text-primary-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Use current location
                </p>
                <p className="text-xs text-gray-500">
                  Allow access to your location
                </p>
              </div>
            </button>
          )}

          {/* Search Results */}
          {results.map((result, index) => (
            <button
              key={result.placeId || index}
              type="button"
              onClick={() => handleSelect(result)}
              className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-gray-50"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
                <MapPin className="h-4 w-4 text-gray-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {result.name}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {result.city && result.state
                    ? `${result.city}, ${result.state}`
                    : result.displayName.split(',').slice(1, 3).join(',')}
                </p>
              </div>
            </button>
          ))}

          {/* No results */}
          {results.length === 0 && query.length >= 3 && !isLoading && (
            <div className="px-4 py-3 text-center text-sm text-gray-500">
              No locations found
            </div>
          )}
        </div>
      )}
    </div>
  )
}
