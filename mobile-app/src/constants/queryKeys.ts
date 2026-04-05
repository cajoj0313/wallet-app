export const queryKeys = {
  me: ['me'] as const,
  ledgers: ['ledgers'] as const,
  categories: (type?: string) => ['categories', type] as const,
  tags: ['tags'] as const,
  transactions: (params: Record<string, unknown>) => ['transactions', params] as const,
  transactionDetail: (id: number) => ['transaction-detail', id] as const,
  budgets: (params: Record<string, unknown>) => ['budgets', params] as const,
  budgetProgress: (params: Record<string, unknown>) => ['budget-progress', params] as const,
  dashboard: (params: Record<string, unknown>) => ['dashboard', params] as const,
  trend: (params: Record<string, unknown>) => ['trend', params] as const,
  categoryRanking: (params: Record<string, unknown>) => ['category-ranking', params] as const,
};
