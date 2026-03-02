/**
 * Driver Registration Page
 * Register as a driver with vehicle details
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  ArrowLeft,
  Car,
  FileText,
  CheckCircle,
  Shield,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { Card } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'

import { useRegisterDriver } from '@/hooks/queries/useDriver'
import { cn } from '@/utils/cn'

import type { VehicleType } from '@/types/driver.types'

// Validation schema
const registerDriverSchema = z.object({
  licenseNumber: z
    .string()
    .min(1, 'License number is required')
    .min(5, 'License number must be at least 5 characters'),
  vehicleModel: z.string().min(1, 'Vehicle model is required'),
  vehicleNumber: z
    .string()
    .min(1, 'Vehicle number is required')
    .regex(/^[A-Z0-9-]+$/i, 'Invalid vehicle number format'),
  vehicleType: z.enum(['BIKE', 'AUTO', 'MINI', 'SEDAN', 'SUV'] as const),
})

type RegisterDriverFormData = z.infer<typeof registerDriverSchema>

// Vehicle type options (matches backend VehicleType enum)
const vehicleTypes: { type: VehicleType; name: string; icon: string; description: string }[] = [
  { type: 'BIKE', name: 'Bike', icon: '🏍️', description: 'Two-wheeler, 1 passenger' },
  { type: 'AUTO', name: 'Auto Rickshaw', icon: '🛺', description: 'Three-wheeler, 3 passengers' },
  { type: 'MINI', name: 'Mini', icon: '🚗', description: 'Compact car, 4 passengers' },
  { type: 'SEDAN', name: 'Sedan', icon: '🚘', description: 'Comfortable sedan, 4 passengers' },
  { type: 'SUV', name: 'SUV', icon: '🚙', description: 'Spacious SUV, 6 passengers' },
]

export function DriverRegisterPage() {
  const navigate = useNavigate()
  const registerDriver = useRegisterDriver()
  const [isSuccess, setIsSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterDriverFormData>({
    resolver: zodResolver(registerDriverSchema),
    defaultValues: {
      vehicleType: 'SEDAN',
    },
  })

  const selectedVehicleType = watch('vehicleType')

  const onSubmit = async (data: RegisterDriverFormData) => {
    try {
      await registerDriver.mutateAsync(data)
      setIsSuccess(true)
    } catch (error) {
      toast.error('Failed to register. Please try again.')
    }
  }

  // Success state
  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Registration Submitted!
          </h2>
          <p className="text-gray-600 mb-6">
            Your driver registration has been submitted successfully. We'll review your
            documents and notify you once your account is verified.
          </p>
          <div className="flex items-center justify-center gap-2 text-amber-600 bg-amber-50 py-3 px-4 rounded-xl mb-6">
            <Shield className="h-5 w-5" />
            <span className="font-medium">Verification in Progress</span>
          </div>
          <Button
            variant="primary"
            fullWidth
            onClick={() => navigate('/driver')}
          >
            Go to Dashboard
          </Button>
        </Card>
      </div>
    )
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
          <h1 className="text-lg font-semibold text-gray-900">Become a Driver</h1>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 py-6">
        {/* Info card */}
        <Card className="mb-6 p-4 bg-primary-50 border-primary-100">
          <div className="flex gap-3">
            <Car className="h-6 w-6 text-primary-600 flex-shrink-0" />
            <div>
              <p className="font-medium text-primary-900">Start earning today</p>
              <p className="text-sm text-primary-700 mt-1">
                Complete your registration to start accepting ride requests and earning money.
              </p>
            </div>
          </div>
        </Card>

        {/* Registration form */}
        <Card className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Vehicle Type Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Vehicle Type
              </label>
              <div className="space-y-2">
                {vehicleTypes.map((vehicle) => (
                  <button
                    key={vehicle.type}
                    type="button"
                    onClick={() => setValue('vehicleType', vehicle.type)}
                    className={cn(
                      'flex w-full items-center gap-4 p-4 rounded-xl border-2 transition-all',
                      selectedVehicleType === vehicle.type
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <span className="text-3xl">{vehicle.icon}</span>
                    <div className="text-left flex-1">
                      <p className="font-medium text-gray-900">{vehicle.name}</p>
                      <p className="text-sm text-gray-500">{vehicle.description}</p>
                    </div>
                    {selectedVehicleType === vehicle.type && (
                      <CheckCircle className="h-5 w-5 text-primary-500" />
                    )}
                  </button>
                ))}
              </div>
              {errors.vehicleType && (
                <p className="mt-2 text-sm text-red-600">{errors.vehicleType.message}</p>
              )}
            </div>

            {/* License Number */}
            <Input
              label="Driver's License Number"
              placeholder="Enter your license number"
              leftIcon={<FileText className="h-5 w-5" />}
              error={errors.licenseNumber?.message}
              {...register('licenseNumber')}
            />

            {/* Vehicle Model */}
            <Input
              label="Vehicle Model"
              placeholder="e.g., Toyota Camry 2022"
              leftIcon={<Car className="h-5 w-5" />}
              error={errors.vehicleModel?.message}
              {...register('vehicleModel')}
            />

            {/* Vehicle Number */}
            <Input
              label="Vehicle Number"
              placeholder="e.g., ABC-1234"
              leftIcon={<span className="text-gray-500 text-sm">#</span>}
              error={errors.vehicleNumber?.message}
              {...register('vehicleNumber')}
            />

            {/* Requirements notice */}
            <div className="bg-gray-50 rounded-xl p-4">
              <h3 className="text-sm font-medium text-gray-900 mb-2">Requirements</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Valid driver's license
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Vehicle registration
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Vehicle insurance
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Clean driving record
                </li>
              </ul>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={registerDriver.isPending}
            >
              Submit Registration
            </Button>
          </form>
        </Card>

        {/* Terms notice */}
        <p className="mt-6 text-center text-xs text-gray-500">
          By registering, you agree to our{' '}
          <a href="#" className="underline hover:text-gray-700">
            Driver Terms of Service
          </a>{' '}
          and{' '}
          <a href="#" className="underline hover:text-gray-700">
            Privacy Policy
          </a>
        </p>
      </main>
    </div>
  )
}
