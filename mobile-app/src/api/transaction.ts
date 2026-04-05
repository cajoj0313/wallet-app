import {apiClient, ApiResponse} from './client';

export type Transaction = {
  id: number;
  ledgerId: number;
  type: string;
  amount: number;
  categoryId: number;
  categoryName?: string;
  subCategoryId?: number;
  subCategoryName?: string;
  note?: string;
  transactionDate: string;
  tagIds?: number[];
};

export type TransactionPage = {
  list: Transaction[];
  pageNo: number;
  pageSize: number;
  total: number;
};

export async function getTransactions(params: {
  ledgerId: number;
  month?: string;
  pageNo?: number;
  pageSize?: number;
}) {
  const response = await apiClient.get<ApiResponse<TransactionPage>>('/transactions', {params});
  return response.data.data;
}

export async function getTransactionDetail(id: number) {
  const response = await apiClient.get<ApiResponse<Transaction>>(`/transactions/${id}`);
  return response.data.data;
}

export async function createTransaction(payload: {
  ledgerId: number;
  type: string;
  amount: number;
  categoryId: number;
  subCategoryId?: number;
  note?: string;
  transactionDate: string;
  tagIds?: number[];
}) {
  const response = await apiClient.post<ApiResponse<{id: number}>>('/transactions', payload);
  return response.data.data;
}

export async function updateTransaction(
  id: number,
  payload: {
    ledgerId: number;
    type: string;
    amount: number;
    categoryId: number;
    subCategoryId?: number;
    note?: string;
    transactionDate: string;
    tagIds?: number[];
  },
) {
  const response = await apiClient.put<ApiResponse<null>>(`/transactions/${id}`, payload);
  return response.data.data;
}

export async function deleteTransaction(id: number) {
  const response = await apiClient.delete<ApiResponse<boolean>>(`/transactions/${id}`);
  return response.data.data;
}
