/**
 * Notification API Service
 * Endpoints for notification management
 * Uses Notification Service on port 8085
 */

import { notificationServiceClient } from './client'
import type { ApiResponse, Page } from '@/types/api.types'
import type { Notification } from '@/types/notification.types'

export const notificationApi = {
  /**
   * Get notifications for user
   * GET /api/notifications/user/{userId}
   */
  getNotifications: (userId: number, page = 0, size = 20) =>
    notificationServiceClient.get<ApiResponse<Page<Notification>>>(
      `/api/notifications/user/${userId}`,
      { params: { page, size } }
    ),

  /**
   * Get unread notifications
   * GET /api/notifications/user/{userId}/unread
   */
  getUnreadNotifications: (userId: number) =>
    notificationServiceClient.get<ApiResponse<Notification[]>>(
      `/api/notifications/user/${userId}/unread`
    ),

  /**
   * Get unread notification count
   * GET /api/notifications/user/{userId}/unread-count
   */
  getUnreadCount: (userId: number) =>
    notificationServiceClient.get<ApiResponse<number>>(
      `/api/notifications/user/${userId}/unread-count`
    ),

  /**
   * Mark notification as read
   * PUT /api/notifications/{notificationId}/read
   */
  markAsRead: (notificationId: number) =>
    notificationServiceClient.put<ApiResponse<Notification>>(
      `/api/notifications/${notificationId}/read`
    ),

  /**
   * Mark all notifications as read
   * PUT /api/notifications/user/{userId}/read-all
   */
  markAllAsRead: (userId: number) =>
    notificationServiceClient.put<ApiResponse<void>>(
      `/api/notifications/user/${userId}/read-all`
    ),

  /**
   * Delete a notification
   * DELETE /api/notifications/{notificationId}
   */
  deleteNotification: (notificationId: number) =>
    notificationServiceClient.delete<ApiResponse<void>>(
      `/api/notifications/${notificationId}`
    ),

  /**
   * Get notification by ID
   * GET /api/notifications/{notificationId}
   */
  getNotification: (notificationId: number) =>
    notificationServiceClient.get<ApiResponse<Notification>>(
      `/api/notifications/${notificationId}`
    ),
}
