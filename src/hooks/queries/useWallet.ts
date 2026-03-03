/**
 * React Query hooks for Wallet operations
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { walletApi } from '@/api'
import { useAuthStore } from '@/store/authStore'

// Query keys
export const walletKeys = {
  all: ['wallet'] as const,
  detail: (userId: number) => [...walletKeys.all, userId] as const,
  balance: (userId: number) => [...walletKeys.all, 'balance', userId] as const,
  transactions: (userId: number, page: number, size: number) =>
    [...walletKeys.all, 'transactions', userId, { page, size }] as const,
  transaction: (id: number) => [...walletKeys.all, 'transaction', id] as const,
}

/**
 * Get user's wallet
 */
export function useWallet() {
  const user = useAuthStore((state) => state.user)

  return useQuery({
    queryKey: walletKeys.detail(user?.id ?? 0),
    queryFn: async () => {
      if (!user?.id) throw new Error('No user')
      const response = await walletApi.getWallet(user.id)
      return response.data.data
    },
    enabled: !!user?.id,
  })
}

/**
 * Get wallet balance
 */
export function useWalletBalance() {
  const user = useAuthStore((state) => state.user)

  return useQuery({
    queryKey: walletKeys.balance(user?.id ?? 0),
    queryFn: async () => {
      if (!user?.id) throw new Error('No user')
      const response = await walletApi.getBalance(user.id)
      return response.data.data
    },
    enabled: !!user?.id,
    staleTime: 30 * 1000, // 30 seconds
  })
}

/**
 * Get transaction history
 */
export function useTransactions(page: number = 0, size: number = 20) {
  const user = useAuthStore((state) => state.user)

  return useQuery({
    queryKey: walletKeys.transactions(user?.id ?? 0, page, size),
    queryFn: async () => {
      if (!user?.id) throw new Error('No user')
      const response = await walletApi.getTransactionHistory(user.id, page, size)
      return response.data.data
    },
    enabled: !!user?.id,
  })
}

/**
 * Get transaction detail
 */
export function useTransaction(id: number) {
  return useQuery({
    queryKey: walletKeys.transaction(id),
    queryFn: async () => {
      const response = await walletApi.getTransaction(id)
      return response.data.data
    },
    enabled: !!id,
  })
}

/**
 * Add money to wallet
 */
export function useAddMoney() {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)

  return useMutation({
    mutationFn: (amount: number) => {
      if (!user?.id) throw new Error('No user')
      return walletApi.addMoney(user.id, { amount, paymentMethod: 'CARD' })
    },
    onSuccess: () => {
      if (user?.id) {
        queryClient.invalidateQueries({ queryKey: walletKeys.detail(user.id) })
        queryClient.invalidateQueries({ queryKey: walletKeys.balance(user.id) })
        queryClient.invalidateQueries({ queryKey: walletKeys.all })
      }
    },
  })
}

/**
 * Create wallet
 */
export function useCreateWallet() {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)

  return useMutation({
    mutationFn: () => {
      if (!user?.id) throw new Error('No user')
      return walletApi.createWallet(user.id)
    },
    onSuccess: () => {
      if (user?.id) {
        queryClient.invalidateQueries({ queryKey: walletKeys.detail(user.id) })
      }
    },
  })
}
