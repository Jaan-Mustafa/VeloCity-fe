import { z } from 'zod'

/**
 * Common validation schemas using Zod
 */

// Email validation
export const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .email('Invalid email address')

// Password validation
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')

// Phone validation (Indian format)
export const phoneSchema = z
  .string()
  .min(1, 'Phone number is required')
  .regex(/^[6-9]\d{9}$/, 'Invalid phone number (10 digits starting with 6-9)')

// Name validation
export const nameSchema = z
  .string()
  .min(2, 'Name must be at least 2 characters')
  .max(100, 'Name must be less than 100 characters')
  .regex(/^[a-zA-Z\s]+$/, 'Name can only contain letters and spaces')

// Login form schema
export const loginSchema = z.object({
  emailOrPhone: z.string().min(1, 'Email or phone is required'),
  password: z.string().min(1, 'Password is required'),
})

// Register form schema
export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  password: passwordSchema,
  confirmPassword: z.string().min(1, 'Please confirm your password'),
  role: z.enum(['RIDER', 'DRIVER'], {
    errorMap: () => ({ message: 'Please select a role' }),
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

// Profile update schema
export const updateProfileSchema = z.object({
  name: nameSchema.optional(),
  phone: phoneSchema.optional(),
  profileImageUrl: z.string().url().optional().nullable(),
})

// Change password schema
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: passwordSchema,
  confirmNewPassword: z.string().min(1, 'Please confirm your new password'),
}).refine((data) => data.newPassword === data.confirmNewPassword, {
  message: 'Passwords do not match',
  path: ['confirmNewPassword'],
})

// Ride request schema
export const rideRequestSchema = z.object({
  pickupLatitude: z.number(),
  pickupLongitude: z.number(),
  pickupAddress: z.string().min(1, 'Pickup location is required'),
  dropoffLatitude: z.number(),
  dropoffLongitude: z.number(),
  dropoffAddress: z.string().min(1, 'Dropoff location is required'),
  vehicleType: z.enum(['STANDARD', 'PREMIUM', 'XL']),
})

// Add money schema
export const addMoneySchema = z.object({
  amount: z
    .number()
    .min(100, 'Minimum amount is ₹100')
    .max(10000, 'Maximum amount is ₹10,000'),
  paymentMethod: z.string().optional(),
})

// Type exports
export type LoginFormData = z.infer<typeof loginSchema>
export type RegisterFormData = z.infer<typeof registerSchema>
export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>
export type RideRequestFormData = z.infer<typeof rideRequestSchema>
export type AddMoneyFormData = z.infer<typeof addMoneySchema>
