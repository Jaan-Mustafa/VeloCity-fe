/**
 * Application Constants
 */

// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
export const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:5000'

// Individual service URLs (use these when not running through Gateway)
export const SERVICE_URLS = {
  USER: import.meta.env.VITE_USER_SERVICE_URL || 'http://localhost:8081',
  DRIVER: import.meta.env.VITE_DRIVER_SERVICE_URL || 'http://localhost:8082',
  RIDE: import.meta.env.VITE_RIDE_SERVICE_URL || 'http://localhost:8083',
  PAYMENT: import.meta.env.VITE_PAYMENT_SERVICE_URL || 'http://localhost:8084',
  NOTIFICATION: import.meta.env.VITE_NOTIFICATION_SERVICE_URL || 'http://localhost:8085',
} as const

// Storage Keys
export const STORAGE_KEYS = {
  AUTH: 'velocity-auth',
  THEME: 'velocity-theme',
  LOCATION: 'velocity-location',
} as const

// Vehicle Types (matches backend VehicleType enum)
export const VEHICLE_TYPES = {
  BIKE: {
    name: 'Bike',
    description: 'Quick and affordable bike rides',
    capacity: 1,
    icon: 'bike',
    baseFare: 10,
    perKmRate: 8,
  },
  AUTO: {
    name: 'Auto Rickshaw',
    description: 'Convenient auto rides for short trips',
    capacity: 3,
    icon: 'car-taxi-front',
    baseFare: 20,
    perKmRate: 12,
  },
  MINI: {
    name: 'Mini',
    description: 'Compact car for everyday trips',
    capacity: 4,
    icon: 'car',
    baseFare: 30,
    perKmRate: 15,
  },
  SEDAN: {
    name: 'Sedan',
    description: 'Comfortable sedan for a smooth ride',
    capacity: 4,
    icon: 'car-front',
    baseFare: 40,
    perKmRate: 18,
  },
  SUV: {
    name: 'SUV',
    description: 'Spacious SUV for groups up to 6',
    capacity: 6,
    icon: 'car-taxi-front',
    baseFare: 50,
    perKmRate: 22,
  },
} as const

// Ride Status (matches backend RideStatus enum)
export const RIDE_STATUS = {
  REQUESTED: 'REQUESTED',
  ACCEPTED: 'ACCEPTED',
  ARRIVED: 'ARRIVED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const

// Map Configuration
export const MAP_CONFIG = {
  DEFAULT_CENTER: { latitude: 28.6139, longitude: 77.2090 }, // New Delhi
  DEFAULT_ZOOM: 14,
  MIN_ZOOM: 10,
  MAX_ZOOM: 18,
  TILE_URL: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  ATTRIBUTION: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
} as const

// Nominatim (Geocoding) Configuration
export const NOMINATIM_CONFIG = {
  BASE_URL: 'https://nominatim.openstreetmap.org',
  USER_AGENT: 'VeloCity/1.0',
} as const

// OSRM (Routing) Configuration
export const OSRM_CONFIG = {
  BASE_URL: 'https://router.project-osrm.org',
} as const

// Polling Intervals (in milliseconds)
export const POLLING_INTERVALS = {
  RIDE_STATUS: 5000,
  DRIVER_LOCATION: 3000,
  NOTIFICATIONS: 30000,
} as const

// Toast Configuration
export const TOAST_CONFIG = {
  DURATION: 4000,
  POSITION: 'top-right' as const,
} as const
