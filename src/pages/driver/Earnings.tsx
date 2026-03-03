/**
 * Driver Earnings Page
 * View total earnings and access trip history
 */

import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Clock,
  ChevronRight,
  Wallet,
  TrendingUp,
} from 'lucide-react'

import { Card } from '@/components/common/Card'
import { Spinner } from '@/components/common/Spinner'
import { useWallet } from '@/hooks/queries/useWallet'
import { formatCurrency } from '@/utils/formatters'
import { BottomNav } from '@/components/layout/BottomNav'

export function DriverEarningsPage() {
  const navigate = useNavigate()
  const { data: wallet, isLoading: walletLoading } = useWallet()

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
        <div className="flex h-14 items-center gap-4 px-4">
          <button
            onClick={() => navigate(-1)}
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-gray-100"
          >
            <ArrowLeft className="h-5 w-5 text-gray-700" />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Earnings</h1>
        </div>
      </header>

      <main className="px-4 py-6 space-y-6">
        {/* Total Earnings Card */}
        <Card className="bg-gradient-to-br from-primary-600 to-primary-700 p-6 text-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
              <Wallet className="h-6 w-6" />
            </div>
            <div>
              <p className="text-primary-100 text-sm">Total Earnings</p>
              {walletLoading ? (
                <div className="h-8 w-32 bg-white/20 rounded animate-pulse" />
              ) : (
                <p className="text-3xl font-bold">{formatCurrency(wallet?.balance || 0)}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 text-primary-100 text-sm">
            <TrendingUp className="h-4 w-4" />
            <span>Available for withdrawal</span>
          </div>
        </Card>

        {/* Trip History Link */}
        <Card
          className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
          onClick={() => navigate('/driver/trips')}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100">
                <Clock className="h-5 w-5 text-primary-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Trip History</p>
                <p className="text-sm text-gray-500">View all your past rides</p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-gray-400" />
          </div>
        </Card>

        {/* Wallet Link */}
        <Card
          className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
          onClick={() => navigate('/wallet')}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
                <Wallet className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Wallet</p>
                <p className="text-sm text-gray-500">View transactions & withdraw</p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-gray-400" />
          </div>
        </Card>
      </main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  )
}
