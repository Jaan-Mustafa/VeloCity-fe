/**
 * Authentication Types
 * Matches backend velocity-user-service DTOs
 */

import type { User } from './user.types'

export interface LoginRequest {
  emailOrPhone: string
  password: string
}

export interface RegisterRequest {
  name: string
  email: string
  phone: string
  password: string
  role: 'RIDER' | 'DRIVER'
}

export interface LoginResponse {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn: number
  user: User
}

export interface RefreshTokenRequest {
  refreshToken: string
}

export interface UpdateProfileRequest {
  name?: string
  phone?: string
  profileImageUrl?: string | null
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}
