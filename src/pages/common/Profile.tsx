/**
 * Profile Page
 * View and edit user profile information
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Camera,
  Check,
  X,
  Shield,
  Calendar,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { Card } from '@/components/common/Card'
import { Avatar } from '@/components/common/Avatar'
import { Badge } from '@/components/common/Badge'

import { useAuthStore } from '@/store/authStore'
import { userApi, getErrorMessage } from '@/api'
import { updateProfileSchema, type UpdateProfileFormData } from '@/utils/validators'
import { formatDate } from '@/utils/formatters'
import { cn } from '@/utils/cn'

export function ProfilePage() {
  const navigate = useNavigate()
  const { user, updateUser } = useAuthStore()
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<UpdateProfileFormData>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
    },
  })

  const onSubmit = async (data: UpdateProfileFormData) => {
    setIsLoading(true)
    try {
      const response = await userApi.updateProfile(data)
      updateUser(response.data.data)
      setIsEditing(false)
      toast.success('Profile updated successfully!')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    reset({
      name: user?.name || '',
      phone: user?.phone || '',
    })
    setIsEditing(false)
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
        <div className="flex h-14 items-center gap-4 px-4">
          <button
            onClick={() => navigate(-1)}
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-gray-100"
          >
            <ArrowLeft className="h-5 w-5 text-gray-700" />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Profile</h1>
          <div className="flex-1" />
          {!isEditing ? (
            <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
              Edit
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={handleCancel}>
                <X className="h-4 w-4" />
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSubmit(onSubmit)}
                isLoading={isLoading}
                disabled={!isDirty}
              >
                <Check className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6">
        {/* Profile Header */}
        <Card className="mb-6 p-6">
          <div className="flex flex-col items-center text-center">
            {/* Avatar with edit button */}
            <div className="relative mb-4">
              <Avatar size="xl" name={user.name} src={user.profileImageUrl || undefined} />
              {isEditing && (
                <button className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 text-white shadow-lg hover:bg-primary-700">
                  <Camera className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Name */}
            <h2 className="text-xl font-semibold text-gray-900">{user.name}</h2>

            {/* Role badge */}
            <Badge
              variant={user.role === 'DRIVER' ? 'warning' : 'primary'}
              className="mt-2"
            >
              {user.role}
            </Badge>

            {/* Verification status */}
            <div className="mt-3 flex items-center gap-1 text-sm">
              {user.isVerified ? (
                <>
                  <Shield className="h-4 w-4 text-green-500" />
                  <span className="text-green-600">Verified Account</span>
                </>
              ) : (
                <>
                  <Shield className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-500">Not Verified</span>
                </>
              )}
            </div>
          </div>
        </Card>

        {/* Profile Form */}
        <Card className="p-6">
          <h3 className="mb-4 text-sm font-medium text-gray-500 uppercase tracking-wider">
            Personal Information
          </h3>

          <form className="space-y-4">
            {/* Name */}
            <div>
              {isEditing ? (
                <Input
                  label="Full Name"
                  leftIcon={<User className="h-5 w-5" />}
                  error={errors.name?.message}
                  {...register('name')}
                />
              ) : (
                <div className="flex items-center gap-3 py-3 border-b border-gray-100">
                  <User className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Full Name</p>
                    <p className="text-gray-900">{user.name}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Email (read-only) */}
            <div className="flex items-center gap-3 py-3 border-b border-gray-100">
              <Mail className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-xs text-gray-500">Email Address</p>
                <p className="text-gray-900">{user.email}</p>
              </div>
              {user.isVerified && (
                <span className="ml-auto text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                  Verified
                </span>
              )}
            </div>

            {/* Phone */}
            <div>
              {isEditing ? (
                <Input
                  label="Phone Number"
                  leftIcon={<Phone className="h-5 w-5" />}
                  error={errors.phone?.message}
                  {...register('phone')}
                />
              ) : (
                <div className="flex items-center gap-3 py-3 border-b border-gray-100">
                  <Phone className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Phone Number</p>
                    <p className="text-gray-900">{user.phone}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Member since */}
            <div className="flex items-center gap-3 py-3">
              <Calendar className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-xs text-gray-500">Member Since</p>
                <p className="text-gray-900">{formatDate(user.createdAt)}</p>
              </div>
            </div>
          </form>
        </Card>

        {/* Quick Actions */}
        <Card className="mt-6 p-4">
          <div className="space-y-2">
            <button
              onClick={() => navigate('/settings/password')}
              className="flex w-full items-center justify-between rounded-lg px-3 py-3 hover:bg-gray-50"
            >
              <span className="text-gray-700">Change Password</span>
              <ArrowLeft className="h-4 w-4 text-gray-400 rotate-180" />
            </button>
            <button
              onClick={() => navigate('/settings')}
              className="flex w-full items-center justify-between rounded-lg px-3 py-3 hover:bg-gray-50"
            >
              <span className="text-gray-700">Account Settings</span>
              <ArrowLeft className="h-4 w-4 text-gray-400 rotate-180" />
            </button>
          </div>
        </Card>
      </main>
    </div>
  )
}
