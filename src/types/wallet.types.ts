/**
 * Wallet & Payment Types
 * Matches backend velocity-payment-service DTOs
 */

export type TransactionType = 'CREDIT' | 'DEBIT' | 'REFUND'
export type TransactionStatus = 'PENDING' | 'COMPLETED' | 'FAILED'

export interface Wallet {
  id: number
  userId: number
  balance: number
  currency: string
  createdAt: string
  updatedAt: string
}

export interface Transaction {
  id: number
  walletId: number
  type: TransactionType
  amount: number
  referenceId: string | null
  description: string
  status: TransactionStatus
  createdAt: string
}

export interface AddMoneyRequest {
  amount: number
  paymentMethod?: string
}

export interface DeductMoneyRequest {
  userId: number
  amount: number
  rideId: number
  description: string
}

export interface RefundRequest {
  userId: number
  amount: number
  rideId: number
  description: string
}

export interface PaymentResponse {
  success: boolean
  transactionId: number
  newBalance: number
  message: string
}
