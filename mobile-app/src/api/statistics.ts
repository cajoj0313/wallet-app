import {apiClient, ApiResponse} from './client';

export type DashboardStatistics = {
  incomeAmount: number;
  expenseAmount: number;
  balanceAmount: number;
  budgetAmount: number;
  budgetUsedPercent: number;
};

export type TrendPoint = {
  label: string;
  amount: number;
};

export type CategoryRanking = {
  categoryId: number;
  categoryName?: string;
  amount: number;
  percent: number;
};

export async function getDashboardStatistics(params: {ledgerId: number; month: string}) {
  const response = await apiClient.get<ApiResponse<DashboardStatistics>>('/statistics/dashboard', {params});
  return response.data.data;
}

export async function getTrend(params: {
  ledgerId: number;
  type: string;
  granularity: string;
  range: string;
}) {
  const response = await apiClient.get<ApiResponse<TrendPoint[]>>('/statistics/trend', {params});
  return response.data.data;
}

export async function getCategoryRanking(params: {
  ledgerId: number;
  type: string;
  granularity: string;
  range: string;
}) {
  const response = await apiClient.get<ApiResponse<CategoryRanking[]>>('/statistics/category-ranking', {params});
  return response.data.data;
}
