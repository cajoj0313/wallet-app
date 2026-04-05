import React from 'react';
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {Alert, Button, FlatList, Text, View} from 'react-native';
import {ApiBusinessError} from '@/api/client';
import {LedgerMonthToolbar} from '@/components/LedgerMonthToolbar';
import {EmptyState, ErrorState, LoadingState} from '@/components/ScreenState';
import {deleteTransaction, getTransactions} from '@/api/transaction';
import {queryKeys} from '@/constants/queryKeys';
import {useAppStore} from '@/store/appStore';
import {useNavigation} from '@react-navigation/native';

export function TransactionListScreen() {
  const navigation = useNavigation<any>();
  const queryClient = useQueryClient();
  const selectedLedgerId = useAppStore((state) => state.selectedLedgerId);
  const selectedMonth = useAppStore((state) => state.selectedMonth);

  const transactionQuery = useQuery({
    queryKey: queryKeys.transactions({selectedLedgerId, selectedMonth, pageNo: 1, pageSize: 20}),
    queryFn: () =>
      getTransactions({
        ledgerId: selectedLedgerId!,
        month: selectedMonth,
        pageNo: 1,
        pageSize: 20,
      }),
    enabled: !!selectedLedgerId,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteTransaction(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.transactions({selectedLedgerId, selectedMonth, pageNo: 1, pageSize: 20}),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard({selectedLedgerId, selectedMonth}),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.budgetProgress({selectedLedgerId, selectedMonth}),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.trend({selectedLedgerId, type: 'expense', granularity: 'month', range: selectedMonth}),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.categoryRanking({selectedLedgerId, type: 'expense', granularity: 'month', range: selectedMonth}),
      });
      Alert.alert('删除成功', '交易已删除');
    },
    onError: (error) => {
      Alert.alert('删除失败', error instanceof ApiBusinessError ? error.message : '删除交易失败，请稍后重试');
    },
  });

  if (!selectedLedgerId) {
    return (
      <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
        <Text>暂无可用账本</Text>
      </View>
    );
  }

  if (transactionQuery.isLoading) {
    return <LoadingState text="交易列表加载中..." />;
  }

  if (transactionQuery.isError) {
    return <ErrorState text="交易列表加载失败" />;
  }

  return (
    <View style={{flex: 1, padding: 16}}>
      <Text style={{fontSize: 24, fontWeight: '600', marginBottom: 12}}>交易列表</Text>
      <LedgerMonthToolbar />
      <Button title="新增交易" onPress={() => navigation.navigate('TransactionForm')} />
      <FlatList
        data={transactionQuery.data?.list ?? []}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={<EmptyState text="暂无交易记录" />}
        renderItem={({item}) => (
          <View style={{paddingVertical: 12, borderBottomWidth: 1, gap: 8}}>
            <Text>{item.categoryName ?? item.categoryId}</Text>
            <Text>{item.note || '-'}</Text>
            <Text>{item.amount}</Text>
            <Text>{item.transactionDate}</Text>
            <View style={{flexDirection: 'row', gap: 8}}>
              <Button title="编辑" onPress={() => navigation.navigate('TransactionForm', {transactionId: item.id})} />
              <Button
                title={deleteMutation.isPending ? '删除中...' : '删除'}
                disabled={deleteMutation.isPending}
                onPress={() =>
                  Alert.alert('确认删除', '确定删除这条交易吗？', [
                    {text: '取消', style: 'cancel'},
                    {text: '删除', style: 'destructive', onPress: () => deleteMutation.mutate(item.id)},
                  ])
                }
              />
            </View>
          </View>
        )}
      />
    </View>
  );
}
