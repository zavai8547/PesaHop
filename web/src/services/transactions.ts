import type { PagedTransactions, Transaction } from '../types/transaction'
import { apiRequest } from './api'

export interface TransactionQuery {
  page?: number
  pageSize?: number
  search?: string
  status?: string
  method?: string
}

export function fetchTransactions(query: TransactionQuery = {}): Promise<PagedTransactions> {
  const params = new URLSearchParams()
  params.set('page', String(query.page ?? 1))
  params.set('pageSize', String(query.pageSize ?? 20))
  if (query.search?.trim()) params.set('search', query.search.trim())
  if (query.status && query.status !== 'All') params.set('status', query.status)
  if (query.method && query.method !== 'All') params.set('method', query.method)

  return apiRequest<PagedTransactions>(`/api/v1/transactions?${params.toString()}`, {
    method: 'GET',
    auth: true,
  })
}

export function fetchTransactionById(id: string): Promise<Transaction> {
  return apiRequest<Transaction>(`/api/v1/transactions/${id}`, {
    method: 'GET',
    auth: true,
  })
}
