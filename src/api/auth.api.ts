/**
 * Authentication API Service
 * Endpoints for user authentication and registration
 * Uses User Service on port 8081
 */

import { userServiceClient } from './client'
import type { ApiResponse } from '@/types/api.types'
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RefreshTokenRequest,
} from '@/types/auth.types'
import type { User } from '@/types/user.types'

export const authApi = {
  /**
   * Register a new user
   * POST /api/auth/register
   */
  register: (data: RegisterRequest) =>
    userServiceClient.post<ApiResponse<User>>('/api/auth/register', data),

  /**
   * Login user
   * POST /api/auth/login
   */
  login: (data: LoginRequest) =>
    userServiceClient.post<ApiResponse<LoginResponse>>('/api/auth/login', data),

  /**
   * Refresh access token
   * POST /api/auth/refresh-token
   */
  refreshToken: (data: RefreshTokenRequest) =>
    userServiceClient.post<ApiResponse<LoginResponse>>('/api/auth/refresh-token', data),

  /**
   * Logout user
   * POST /api/auth/logout
   */
  logout: () => userServiceClient.post<ApiResponse<void>>('/api/auth/logout'),

  /**
   * Check authentication status
   * GET /api/auth/status
   */
  checkStatus: () => userServiceClient.get<ApiResponse<boolean>>('/api/auth/status'),
}
