import React from 'react';
import {useQuery} from '@tanstack/react-query';
import {Text, View} from 'react-native';
import {getDashboardStatistics} from '@/api/statistics';
import {LedgerMonthToolbar} from '@/components/LedgerMonthToolbar';
import {ErrorState, LoadingState} from '@/components/ScreenState';
import {queryKeys} from '@/constants/queryKeys';
import {useAppStore} from '@/store/appStore';

export function DashboardScreen() {
  const selectedLedgerId = useAppStore((state) => state.selectedLedgerId);
  const selectedMonth = useAppStore((state) => state.selectedMonth);

  const dashboardQuery = useQuery({
    queryKey: queryKeys.dashboard({selectedLedgerId, selectedMonth}),
    queryFn: () => getDashboardStatistics({ledgerId: selectedLedgerId!, month: selectedMonth}),
    enabled: !!selectedLedgerId,
  });

  if (!selectedLedgerId) {
    return (
      <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
        <Text>暂无可用账本</Text>
      </View>
    );
  }

  if (dashboardQuery.isLoading) {
    return <LoadingState text="首页数据加载中..." />;
  }

  if (dashboardQuery.isError) {
    return <ErrorState text="首页数据加载失败" />;
  }

  return (
    <View style={{flex: 1, padding: 24, gap: 12}}>
      <Text style={{fontSize: 24, fontWeight: '600'}}>首页总览</Text>
      <LedgerMonthToolbar />
      <Text>月份: {selectedMonth}</Text>
      <Text>收入: {dashboardQuery.data?.incomeAmount ?? '-'}</Text>
      <Text>支出: {dashboardQuery.data?.expenseAmount ?? '-'}</Text>
      <Text>结余: {dashboardQuery.data?.balanceAmount ?? '-'}</Text>
      <Text>预算: {dashboardQuery.data?.budgetAmount ?? '-'}</Text>
      <Text>预算使用率: {dashboardQuery.data?.budgetUsedPercent ?? '-'}%</Text>
    </View>
  );
}
