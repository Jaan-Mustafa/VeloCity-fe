/**
 * Wallet API Service
 * Endpoints for wallet and payment management
 * Uses Payment Service on port 8084
 */

import { paymentServiceClient } from './client'
import type { ApiResponse, Page } from '@/types/api.types'
import type {
  Wallet,
  Transaction,
  AddMoneyRequest,
  PaymentResponse,
} from '@/types/wallet.types'

export const walletApi = {
  /**
   * Create a new wallet for user
   * POST /api/wallets/create
   */
  createWallet: (userId: number) =>
    paymentServiceClient.post<ApiResponse<Wallet>>('/api/wallets/create', null, {
      params: { userId },
    }),

  /**
   * Get wallet by user ID
   * GET /api/wallets/user/{userId}
   */
  getWallet: (userId: number) =>
    paymentServiceClient.get<ApiResponse<Wallet>>(`/api/wallets/user/${userId}`),

  /**
   * Get wallet balance
   * GET /api/wallets/balance/{userId}
   */
  getBalance: (userId: number) =>
    paymentServiceClient.get<ApiResponse<number>>(`/api/wallets/balance/${userId}`),

  /**
   * Add money to wallet
   * POST /api/wallets/add-money/{userId}
   */
  addMoney: (userId: number, data: AddMoneyRequest) =>
    paymentServiceClient.post<ApiResponse<PaymentResponse>>(
      `/api/wallets/add-money/${userId}`,
      data
    ),

  /**
   * Get transaction history
   * GET /api/wallets/transactions/{userId}
   */
  getTransactionHistory: (userId: number, page = 0, size = 20) =>
    paymentServiceClient.get<ApiResponse<Page<Transaction>>>(
      `/api/wallets/transactions/${userId}`,
      { params: { page, size } }
    ),

  /**
   * Get transaction by ID
   * GET /api/wallets/transactions/detail/{transactionId}
   */
  getTransaction: (transactionId: number) =>
    paymentServiceClient.get<ApiResponse<Transaction>>(
      `/api/wallets/transactions/detail/${transactionId}`
    ),
}
