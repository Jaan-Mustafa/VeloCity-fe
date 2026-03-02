/**
 * Notification Types
 * Matches backend velocity-notification-service DTOs
 */

export type NotificationType =
  | 'RIDE_REQUESTED'
  | 'RIDE_ACCEPTED'
  | 'DRIVER_ARRIVED'
  | 'RIDE_STARTED'
  | 'RIDE_COMPLETED'
  | 'RIDE_CANCELLED'
  | 'PAYMENT_SUCCESS'
  | 'PAYMENT_FAILED'
  | 'PROMO'
  | 'SYSTEM'

export interface Notification {
  id: number
  userId: number
  type: NotificationType
  title: string
  message: string
  data: Record<string, unknown> | null
  isRead: boolean
  createdAt: string
}

export interface SendNotificationRequest {
  userId: number
  type: NotificationType
  title: string
  message: string
  data?: Record<string, unknown>
}

export interface NotificationResponse {
  id: number
  success: boolean
  message: string
}
