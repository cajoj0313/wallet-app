import {apiClient, ApiResponse} from './client';

export type Budget = {
  id: number;
  ledgerId: number;
  categoryId: number;
  categoryName?: string;
  amount: number;
  periodType: string;
  periodValue: string;
};

export type BudgetProgress = {
  categoryId: number;
  categoryName: string;
  budgetAmount: number;
  spentAmount: number;
  remainingAmount: number;
  progressPercent: number;
  status: string;
};

export async function getBudgetProgress(params: {
  ledgerId: number;
  periodType: string;
  periodValue: string;
}) {
  const response = await apiClient.get<ApiResponse<BudgetProgress[]>>('/budgets/progress', {params});
  return response.data.data;
}

export async function getBudgets(params: {
  ledgerId: number;
  periodType: string;
  periodValue: string;
}) {
  const response = await apiClient.get<ApiResponse<Budget[]>>('/budgets', {params});
  return response.data.data;
}

export async function createBudget(payload: {
  ledgerId: number;
  categoryId: number;
  periodType: string;
  periodValue: string;
  amount: number;
}) {
  const response = await apiClient.post<ApiResponse<{id: number}>>('/budgets', payload);
  return response.data.data;
}

export async function updateBudget(id: number, payload: {amount: number}) {
  const response = await apiClient.put<ApiResponse<null>>(`/budgets/${id}`, payload);
  return response.data.data;
}

export async function deleteBudget(id: number) {
  const response = await apiClient.delete<ApiResponse<boolean>>(`/budgets/${id}`);
  return response.data.data;
}
