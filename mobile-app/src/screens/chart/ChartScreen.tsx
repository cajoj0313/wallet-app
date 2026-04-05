import React from 'react';
import {useQuery} from '@tanstack/react-query';
import {FlatList, Text, View} from 'react-native';
import {getCategoryRanking, getTrend} from '@/api/statistics';
import {LedgerMonthToolbar} from '@/components/LedgerMonthToolbar';
import {EmptyState, ErrorState, LoadingState} from '@/components/ScreenState';
import {queryKeys} from '@/constants/queryKeys';
import {useAppStore} from '@/store/appStore';

export function ChartScreen() {
  const selectedLedgerId = useAppStore((state) => state.selectedLedgerId);
  const selectedMonth = useAppStore((state) => state.selectedMonth);

  const trendQuery = useQuery({
    queryKey: queryKeys.trend({
      selectedLedgerId,
      type: 'expense',
      granularity: 'month',
      range: selectedMonth,
    }),
    queryFn: () =>
      getTrend({
        ledgerId: selectedLedgerId!,
        type: 'expense',
        granularity: 'month',
        range: selectedMonth,
      }),
    enabled: !!selectedLedgerId,
  });

  const rankingQuery = useQuery({
    queryKey: queryKeys.categoryRanking({
      selectedLedgerId,
      type: 'expense',
      granularity: 'month',
      range: selectedMonth,
    }),
    queryFn: () =>
      getCategoryRanking({
        ledgerId: selectedLedgerId!,
        type: 'expense',
        granularity: 'month',
        range: selectedMonth,
      }),
    enabled: !!selectedLedgerId,
  });

  if (!selectedLedgerId) {
    return (
      <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
        <Text>暂无可用账本</Text>
      </View>
    );
  }

  if (trendQuery.isLoading || rankingQuery.isLoading) {
    return <LoadingState text="图表数据加载中..." />;
  }

  if (trendQuery.isError || rankingQuery.isError) {
    return <ErrorState text="图表数据加载失败" />;
  }

  return (
    <View style={{flex: 1, padding: 16, gap: 16}}>
      <Text style={{fontSize: 24, fontWeight: '600'}}>图表统计</Text>
      <LedgerMonthToolbar />
      <View>
        <Text style={{fontSize: 18, fontWeight: '500', marginBottom: 8}}>趋势</Text>
        <FlatList
          data={trendQuery.data ?? []}
          keyExtractor={(item) => item.label}
          horizontal
          ListEmptyComponent={<EmptyState text="暂无趋势数据" />}
          renderItem={({item}) => (
            <View style={{padding: 12, borderWidth: 1, marginRight: 8, minWidth: 80}}>
              <Text>{item.label}</Text>
              <Text>{item.amount}</Text>
            </View>
          )}
        />
      </View>
      <View style={{flex: 1}}>
        <Text style={{fontSize: 18, fontWeight: '500', marginBottom: 8}}>分类排行</Text>
        <FlatList
          data={rankingQuery.data ?? []}
          keyExtractor={(item) => String(item.categoryId)}
          ListEmptyComponent={<EmptyState text="暂无分类排行数据" />}
          renderItem={({item}) => (
            <View style={{paddingVertical: 12, borderBottomWidth: 1}}>
              <Text>{item.categoryName ?? item.categoryId}</Text>
              <Text>金额: {item.amount}</Text>
              <Text>占比: {item.percent}%</Text>
            </View>
          )}
        />
      </View>
    </View>
  );
}
