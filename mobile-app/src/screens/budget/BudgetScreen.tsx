import React, {useMemo, useState} from 'react';
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {Alert, Button, FlatList, Text, TextInput, View} from 'react-native';
import {createBudget, deleteBudget, getBudgetProgress, getBudgets, updateBudget} from '@/api/budget';
import {ApiBusinessError} from '@/api/client';
import {getCategories} from '@/api/category';
import {LedgerMonthToolbar} from '@/components/LedgerMonthToolbar';
import {EmptyState, ErrorState, LoadingState} from '@/components/ScreenState';
import {queryKeys} from '@/constants/queryKeys';
import {useAppStore} from '@/store/appStore';

export function BudgetScreen() {
  const queryClient = useQueryClient();
  const selectedLedgerId = useAppStore((state) => state.selectedLedgerId);
  const selectedMonth = useAppStore((state) => state.selectedMonth);
  const [amount, setAmount] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [editingBudgetId, setEditingBudgetId] = useState<number | null>(null);
  const [errorText, setErrorText] = useState('');

  const categoriesQuery = useQuery({
    queryKey: queryKeys.categories('expense'),
    queryFn: () => getCategories('expense'),
  });

  const budgetListQuery = useQuery({
    queryKey: queryKeys.budgets({selectedLedgerId, selectedMonth}),
    queryFn: () =>
      getBudgets({
        ledgerId: selectedLedgerId!,
        periodType: 'month',
        periodValue: selectedMonth,
      }),
    enabled: !!selectedLedgerId,
  });

  const budgetProgressQuery = useQuery({
    queryKey: queryKeys.budgetProgress({selectedLedgerId, selectedMonth}),
    queryFn: () =>
      getBudgetProgress({
        ledgerId: selectedLedgerId!,
        periodType: 'month',
        periodValue: selectedMonth,
      }),
    enabled: !!selectedLedgerId,
  });

  const availableCategories = useMemo(
    () => (categoriesQuery.data ?? []).flatMap((category) => [category, ...category.children]),
    [categoriesQuery.data],
  );

  const progressMap = useMemo(
    () =>
      Object.fromEntries((budgetProgressQuery.data ?? []).map((item) => [item.categoryId, item])),
    [budgetProgressQuery.data],
  );

  const reloadBudgetQueries = () => {
    queryClient.invalidateQueries({queryKey: queryKeys.budgets({selectedLedgerId, selectedMonth})});
    queryClient.invalidateQueries({queryKey: queryKeys.budgetProgress({selectedLedgerId, selectedMonth})});
    queryClient.invalidateQueries({queryKey: queryKeys.dashboard({selectedLedgerId, selectedMonth})});
  };

  const createMutation = useMutation({
    mutationFn: () =>
      createBudget({
        ledgerId: selectedLedgerId!,
        categoryId: selectedCategoryId!,
        periodType: 'month',
        periodValue: selectedMonth,
        amount: Number(amount),
      }),
    onSuccess: () => {
      setAmount('');
      setSelectedCategoryId(null);
      setErrorText('');
      reloadBudgetQueries();
      Alert.alert('新增成功', '预算已创建');
    },
    onError: (error) => {
      setErrorText(error instanceof ApiBusinessError ? error.message : '新增预算失败');
    },
  });

  const updateMutation = useMutation({
    mutationFn: () =>
      updateBudget(editingBudgetId!, {
        amount: Number(amount),
      }),
    onSuccess: () => {
      setAmount('');
      setSelectedCategoryId(null);
      setEditingBudgetId(null);
      setErrorText('');
      reloadBudgetQueries();
      Alert.alert('保存成功', '预算已更新');
    },
    onError: (error) => {
      setErrorText(error instanceof ApiBusinessError ? error.message : '修改预算失败');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteBudget(id),
    onSuccess: () => {
      setErrorText('');
      reloadBudgetQueries();
      Alert.alert('删除成功', '预算已删除');
    },
    onError: (error) => {
      setErrorText(error instanceof ApiBusinessError ? error.message : '删除预算失败');
    },
  });

  if (!selectedLedgerId) {
    return (
      <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
        <Text>暂无可用账本</Text>
      </View>
    );
  }

  if (budgetProgressQuery.isLoading || budgetListQuery.isLoading || categoriesQuery.isLoading) {
    return <LoadingState text="预算数据加载中..." />;
  }

  if (budgetProgressQuery.isError || budgetListQuery.isError || categoriesQuery.isError) {
    return <ErrorState text="预算数据加载失败" />;
  }

  return (
    <View style={{flex: 1, padding: 16, gap: 12}}>
      <Text style={{fontSize: 24, fontWeight: '600', marginBottom: 12}}>预算</Text>
      <LedgerMonthToolbar />
      <Text style={{fontSize: 18, fontWeight: '500'}}>预算设置</Text>
      <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 8}}>
        {availableCategories.map((category) => (
          <Button
            key={category.id}
            title={selectedCategoryId === category.id ? `✓ ${category.name}` : category.name}
            onPress={() => setSelectedCategoryId(category.id)}
            disabled={createMutation.isPending || updateMutation.isPending}
          />
        ))}
      </View>
      <TextInput
        value={amount}
        onChangeText={setAmount}
        placeholder="预算金额"
        keyboardType="numeric"
        style={{borderWidth: 1, padding: 12}}
        editable={!createMutation.isPending && !updateMutation.isPending}
      />
      {errorText ? <Text style={{color: '#DC2626'}}>{errorText}</Text> : null}
      <Button
        title={createMutation.isPending || updateMutation.isPending ? '提交中...' : editingBudgetId ? '保存预算' : '新增预算'}
        onPress={() => (editingBudgetId ? updateMutation.mutate() : createMutation.mutate())}
        disabled={!selectedCategoryId || !amount.trim() || createMutation.isPending || updateMutation.isPending || deleteMutation.isPending}
      />
      {editingBudgetId ? (
        <Button
          title="取消编辑"
          onPress={() => {
            setEditingBudgetId(null);
            setSelectedCategoryId(null);
            setAmount('');
            setErrorText('');
          }}
          disabled={createMutation.isPending || updateMutation.isPending}
        />
      ) : null}
      <FlatList
        data={budgetListQuery.data ?? []}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={<EmptyState text="当前月份暂无预算" />}
        renderItem={({item}) => (
          <View style={{paddingVertical: 12, borderBottomWidth: 1, gap: 4}}>
            <Text>{item.categoryName}</Text>
            <Text>预算: {item.amount}</Text>
            <Text>已用: {progressMap[item.categoryId]?.spentAmount ?? 0}</Text>
            <Text>剩余: {progressMap[item.categoryId]?.remainingAmount ?? item.amount}</Text>
            <Text>进度: {progressMap[item.categoryId]?.progressPercent ?? 0}%</Text>
            <Text>状态: {progressMap[item.categoryId]?.status ?? 'normal'}</Text>
            <View style={{flexDirection: 'row', gap: 8}}>
              <Button
                title="编辑"
                onPress={() => {
                  setEditingBudgetId(item.id);
                  setSelectedCategoryId(item.categoryId);
                  setAmount(String(item.amount));
                  setErrorText('');
                }}
                disabled={createMutation.isPending || updateMutation.isPending || deleteMutation.isPending}
              />
              <Button
                title={deleteMutation.isPending ? '删除中...' : '删除'}
                onPress={() =>
                  Alert.alert('确认删除', `确定删除「${item.categoryName}」预算吗？`, [
                    {text: '取消', style: 'cancel'},
                    {text: '删除', style: 'destructive', onPress: () => deleteMutation.mutate(item.id)},
                  ])
                }
                disabled={deleteMutation.isPending}
              />
            </View>
          </View>
        )}
      />
    </View>
  );
}
