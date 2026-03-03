/**
 * Axios API Client with interceptors
 * Handles authentication tokens, refresh logic, and error handling
 */

import axios, { type AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig, type AxiosInstance } from 'axios'
import { API_BASE_URL, SERVICE_URLS } from '@/utils/constants'

// Create base axios instance
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Create service-specific clients
export const userServiceClient = axios.create({
  baseURL: SERVICE_URLS.USER,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

export const driverServiceClient = axios.create({
  baseURL: SERVICE_URLS.DRIVER,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

export const rideServiceClient = axios.create({
  baseURL: SERVICE_URLS.RIDE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

export const paymentServiceClient = axios.create({
  baseURL: SERVICE_URLS.PAYMENT,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

export const notificationServiceClient = axios.create({
  baseURL: SERVICE_URLS.NOTIFICATION,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// All service clients that need interceptors
const allClients = [
  apiClient,
  userServiceClient,
  driverServiceClient,
  rideServiceClient,
  paymentServiceClient,
  notificationServiceClient,
]

// Flag to prevent multiple refresh requests
let isRefreshing = false
let refreshSubscribers: ((token: string) => void)[] = []

// Subscribe to token refresh
function subscribeTokenRefresh(callback: (token: string) => void) {
  refreshSubscribers.push(callback)
}

// Notify all subscribers with new token
function onTokenRefreshed(token: string) {
  refreshSubscribers.forEach(callback => callback(token))
  refreshSubscribers = []
}

// Get auth state from localStorage (Zustand persist)
function getAuthState() {
  try {
    const stored = localStorage.getItem('velocity-auth')
    if (stored) {
      const parsed = JSON.parse(stored)
      return parsed.state || {}
    }
  } catch {
    // Ignore parse errors
  }
  return {}
}

// Update auth state in localStorage
function updateAuthToken(accessToken: string) {
  try {
    const stored = localStorage.getItem('velocity-auth')
    if (stored) {
      const parsed = JSON.parse(stored)
      parsed.state.accessToken = accessToken
      localStorage.setItem('velocity-auth', JSON.stringify(parsed))
    }
  } catch {
    // Ignore errors
  }
}

// Clear auth state
function clearAuthState() {
  localStorage.removeItem('velocity-auth')
}

/**
 * Setup interceptors for a client
 */
function setupInterceptors(client: AxiosInstance) {
  // Request Interceptor - Adds Authorization header with JWT token
  client.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const { accessToken, user } = getAuthState()

      // Add Authorization header
      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`
      }

      // Add X-User-Id header for ride service (only if not already set)
      if (user?.id && !config.headers['X-User-Id']) {
        config.headers['X-User-Id'] = user.id.toString()
      }

      return config
    },
    (error: AxiosError) => {
      return Promise.reject(error)
    }
  )

  // Response Interceptor - Handles 401 errors with token refresh
  client.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean }

      // If not 401 or already retried, reject
      if (error.response?.status !== 401 || originalRequest._retry) {
        return Promise.reject(error)
      }

      // Don't refresh for auth endpoints
      if (originalRequest.url?.includes('/api/auth/')) {
        return Promise.reject(error)
      }

      // If already refreshing, queue this request
      if (isRefreshing) {
        return new Promise((resolve) => {
          subscribeTokenRefresh((token: string) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`
            }
            resolve(client(originalRequest))
          })
        })
      }

      // Start refresh
      originalRequest._retry = true
      isRefreshing = true

      try {
        const { refreshToken } = getAuthState()

        if (!refreshToken) {
          throw new Error('No refresh token')
        }

        // Call refresh endpoint (use user service for refresh)
        const response = await axios.post(`${SERVICE_URLS.USER}/api/auth/refresh-token`, {
          refreshToken,
        })

        const { accessToken: newToken } = response.data.data

        // Update stored token
        updateAuthToken(newToken)

        // Notify queued requests
        onTokenRefreshed(newToken)

        // Retry original request
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`
        }

        return client(originalRequest)
      } catch (refreshError) {
        // Clear auth and redirect to login
        clearAuthState()
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }
  )
}

// Apply interceptors to all clients
allClients.forEach(setupInterceptors)

/**
 * Helper to extract error message from API response
 */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ message?: string }>

    // Server responded with error
    if (axiosError.response?.data?.message) {
      return axiosError.response.data.message
    }

    // Network error
    if (axiosError.code === 'ERR_NETWORK') {
      return 'Network error. Please check your connection.'
    }

    // Timeout
    if (axiosError.code === 'ECONNABORTED') {
      return 'Request timeout. Please try again.'
    }

    // HTTP status messages
    switch (axiosError.response?.status) {
      case 400:
        return 'Invalid request. Please check your input.'
      case 401:
        return 'Session expired. Please login again.'
      case 403:
        return 'You do not have permission to perform this action.'
      case 404:
        return 'Resource not found.'
      case 429:
        return 'Too many requests. Please wait and try again.'
      case 500:
        return 'Server error. Please try again later.'
      default:
        return 'Something went wrong. Please try again.'
    }
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'An unexpected error occurred.'
}

export default apiClient
