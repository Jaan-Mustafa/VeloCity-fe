/**
 * Generic API Response Types
 * Matches backend com.velocity.core.dto.ApiResponse
 */

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  timestamp: string
}

export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
  first: boolean
  last: boolean
  empty: boolean
}

export interface ErrorResponse {
  success: false
  message: string
  timestamp: string
  errors?: Record<string, string[]>
}

export interface ValidationError {
  field: string
  message: string
}

export interface ValidationErrorResponse {
  success: false
  message: string
  timestamp: string
  errors: ValidationError[]
}

// Coordinates
export interface Coordinates {
  latitude: number
  longitude: number
}

export interface Location extends Coordinates {
  address?: string
}

// Generic query params
export interface PaginationParams {
  page?: number
  size?: number
  sort?: string
}
