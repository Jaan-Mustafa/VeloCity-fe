/**
 * User API Service
 * Endpoints for user profile management
 * Uses User Service on port 8081
 */

import { userServiceClient } from './client'
import type { ApiResponse } from '@/types/api.types'
import type { User } from '@/types/user.types'
import type { UpdateProfileRequest, ChangePasswordRequest } from '@/types/auth.types'

export const userApi = {
  /**
   * Get current user profile
   * GET /api/users/profile
   */
  getProfile: () => userServiceClient.get<ApiResponse<User>>('/api/users/profile'),

  /**
   * Get user by ID
   * GET /api/users/{userId}
   */
  getUserById: (userId: number) =>
    userServiceClient.get<ApiResponse<User>>(`/api/users/${userId}`),

  /**
   * Update user profile
   * PUT /api/users/profile
   */
  updateProfile: (data: UpdateProfileRequest) =>
    userServiceClient.put<ApiResponse<User>>('/api/users/profile', data),

  /**
   * Change user password
   * PUT /api/users/change-password
   */
  changePassword: (data: ChangePasswordRequest) =>
    userServiceClient.put<ApiResponse<void>>('/api/users/change-password', data),

  /**
   * Deactivate user account
   * DELETE /api/users/profile
   */
  deactivateAccount: () =>
    userServiceClient.delete<ApiResponse<void>>('/api/users/profile'),

  /**
   * Verify user (admin only)
   * POST /api/users/verify/{userId}
   */
  verifyUser: (userId: number) =>
    userServiceClient.post<ApiResponse<void>>(`/api/users/verify/${userId}`),
}
