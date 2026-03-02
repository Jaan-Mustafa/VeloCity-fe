/**
 * User Types
 * Matches backend velocity-user-service DTOs
 */

export type UserRole = 'RIDER' | 'DRIVER' | 'ADMIN'

export interface User {
  id: number
  name: string
  email: string
  phone: string
  role: UserRole
  isActive: boolean
  isVerified: boolean
  profileImageUrl: string | null
  createdAt: string
  updatedAt: string
}

export interface UserProfile extends User {
  // Extended user profile if needed
}
