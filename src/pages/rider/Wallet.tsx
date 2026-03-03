/**
 * Wallet Page
 * Manage wallet balance and transactions
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  ArrowLeft,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Wallet,
  CreditCard,
  Clock,
  RefreshCw,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { Modal } from '@/components/common/Modal'
import { Spinner } from '@/components/common/Spinner'
import { EmptyState } from '@/components/common/EmptyState'
import { Badge } from '@/components/common/Badge'

import { useWallet, useTransactions, useAddMoney, useCreateWallet } from '@/hooks/queries/useWallet'
import { formatCurrency, formatDate, formatTime } from '@/utils/formatters'
import { cn } from '@/utils/cn'
import { BottomNav } from '@/components/layout/BottomNav'

import type { Transaction, TransactionType } from '@/types/wallet.types'

// Add money validation schema
const addMoneySchema = z.object({
  amount: z
    .number({ invalid_type_error: 'Please enter a valid amount' })
    .min(10, 'Minimum amount is $10')
    .max(10000, 'Maximum amount is $10,000'),
})

type AddMoneyFormData = z.infer<typeof addMoneySchema>

// Quick add amounts
const quickAmounts = [50, 100, 200, 500]

export function WalletPage() {
  const navigate = useNavigate()
  const [showAddMoneyModal, setShowAddMoneyModal] = useState(false)
  const [page, setPage] = useState(0)

  const { data: wallet, isLoading: walletLoading, error: walletError } = useWallet()
  const { data: transactions, isLoading: txLoading } = useTransactions(page, 20)
  const addMoney = useAddMoney()
  const createWallet = useCreateWallet()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<AddMoneyFormData>({
    resolver: zodResolver(addMoneySchema),
    defaultValues: { amount: 100 },
  })

  const watchedAmount = watch('amount')

  const handleAddMoney = async (data: AddMoneyFormData) => {
    try {
      await addMoney.mutateAsync(data.amount)
      toast.success(`Added ${formatCurrency(data.amount)} to your wallet`)
      setShowAddMoneyModal(false)
      reset()
    } catch (error) {
      toast.error('Failed to add money')
    }
  }

  const handleCreateWallet = async () => {
    try {
      await createWallet.mutateAsync()
      toast.success('Wallet created successfully')
    } catch (error) {
      toast.error('Failed to create wallet')
    }
  }

  // No wallet yet
  if (!walletLoading && !wallet && !walletError) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
          <div className="flex h-14 items-center gap-4 px-4">
            <button
              onClick={() => navigate(-1)}
              className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-gray-100"
            >
              <ArrowLeft className="h-5 w-5 text-gray-700" />
            </button>
            <h1 className="text-lg font-semibold text-gray-900">Wallet</h1>
          </div>
        </header>

        <main className="px-4 py-12">
          <EmptyState
            icon={<Wallet className="h-12 w-12" />}
            title="No wallet yet"
            description="Create a wallet to start paying for rides"
            action={
              <Button
                isLoading={createWallet.isPending}
                onClick={handleCreateWallet}
              >
                Create Wallet
              </Button>
            }
          />
        </main>

        {/* Bottom Navigation */}
        <BottomNav />
      </div>
    )
  }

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
          <h1 className="text-lg font-semibold text-gray-900">Wallet</h1>
        </div>
      </header>

      <main className="px-4 py-6 space-y-6">
        {/* Balance Card */}
        <Card className="bg-gradient-to-br from-primary-600 to-primary-700 p-6 text-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
              <Wallet className="h-6 w-6" />
            </div>
            <div>
              <p className="text-primary-100 text-sm">Available Balance</p>
              {walletLoading ? (
                <div className="h-8 w-32 bg-white/20 rounded animate-pulse" />
              ) : (
                <p className="text-3xl font-bold">{formatCurrency(wallet?.balance || 0)}</p>
              )}
            </div>
          </div>

          <Button
            variant="secondary"
            fullWidth
            leftIcon={<Plus className="h-5 w-5" />}
            onClick={() => setShowAddMoneyModal(true)}
            className="bg-white text-primary-700 hover:bg-primary-50"
          >
            Add Money
          </Button>
        </Card>

        {/* Transaction History */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Transaction History</h2>
          </div>

          {txLoading ? (
            <div className="flex justify-center py-12">
              <Spinner size="lg" />
            </div>
          ) : !transactions?.content?.length ? (
            <Card className="p-8">
              <EmptyState
                icon={<Clock className="h-10 w-10" />}
                title="No transactions yet"
                description="Your transaction history will appear here"
              />
            </Card>
          ) : (
            <Card className="divide-y divide-gray-100 overflow-hidden">
              {transactions.content.map((tx) => (
                <TransactionItem key={tx.id} transaction={tx} />
              ))}
            </Card>
          )}

          {/* Pagination */}
          {transactions && transactions.totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={transactions.first}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Previous
              </Button>
              <span className="text-sm text-gray-600">
                Page {transactions.number + 1} of {transactions.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={transactions.last}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </main>

      {/* Add Money Modal */}
      <Modal
        isOpen={showAddMoneyModal}
        onClose={() => setShowAddMoneyModal(false)}
        title="Add Money"
        size="md"
      >
        <form onSubmit={handleSubmit(handleAddMoney)} className="space-y-6">
          {/* Quick amounts */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quick Select
            </label>
            <div className="grid grid-cols-4 gap-2">
              {quickAmounts.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => setValue('amount', amount)}
                  className={cn(
                    'py-2 px-3 rounded-lg border text-sm font-medium transition-colors',
                    watchedAmount === amount
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 hover:border-gray-300'
                  )}
                >
                  {formatCurrency(amount)}
                </button>
              ))}
            </div>
          </div>

          {/* Custom amount */}
          <Input
            label="Amount"
            type="number"
            placeholder="Enter amount"
            leftIcon={<span className="text-gray-500">$</span>}
            error={errors.amount?.message}
            {...register('amount', { valueAsNumber: true })}
          />

          {/* Payment method (mock) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Method
            </label>
            <Card className="p-3 border-2 border-primary-500 bg-primary-50">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white">
                  <CreditCard className="h-5 w-5 text-gray-700" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Credit Card</p>
                  <p className="text-sm text-gray-500">**** **** **** 4242</p>
                </div>
              </div>
            </Card>
          </div>

          <Button
            type="submit"
            variant="primary"
            fullWidth
            size="lg"
            isLoading={addMoney.isPending}
          >
            Add {formatCurrency(watchedAmount || 0)}
          </Button>
        </form>
      </Modal>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  )
}

// Transaction item component
function TransactionItem({ transaction }: { transaction: Transaction }) {
  const isCredit = transaction.type === 'CREDIT' || transaction.type === 'REFUND'

  const typeConfig: Record<TransactionType, { icon: React.ReactNode; color: string }> = {
    CREDIT: {
      icon: <ArrowDownLeft className="h-5 w-5 text-green-600" />,
      color: 'text-green-600',
    },
    DEBIT: {
      icon: <ArrowUpRight className="h-5 w-5 text-red-600" />,
      color: 'text-red-600',
    },
    REFUND: {
      icon: <RefreshCw className="h-5 w-5 text-blue-600" />,
      color: 'text-blue-600',
    },
  }

  const config = typeConfig[transaction.type]

  return (
    <div className="flex items-center gap-4 p-4">
      <div
        className={cn(
          'flex h-10 w-10 items-center justify-center rounded-full',
          isCredit ? 'bg-green-100' : 'bg-red-100'
        )}
      >
        {config.icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-900 truncate">{transaction.description}</p>
        <p className="text-sm text-gray-500">
          {formatDate(transaction.createdAt)} at {formatTime(transaction.createdAt)}
        </p>
      </div>
      <div className="text-right">
        <p className={cn('font-semibold', config.color)}>
          {isCredit ? '+' : '-'}{formatCurrency(transaction.amount)}
        </p>
        <Badge variant={transaction.status === 'COMPLETED' ? 'success' : 'warning'} size="sm">
          {transaction.status}
        </Badge>
      </div>
    </div>
  )
}
