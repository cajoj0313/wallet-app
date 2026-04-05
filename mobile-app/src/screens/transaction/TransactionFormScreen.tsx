import React, {useEffect, useMemo, useState} from 'react';
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {Alert, Button, FlatList, Text, TextInput, View} from 'react-native';
import {ApiBusinessError} from '@/api/client';
import {getCategories} from '@/api/category';
import {getTags} from '@/api/tag';
import {createTransaction, getTransactionDetail, updateTransaction} from '@/api/transaction';
import {queryKeys} from '@/constants/queryKeys';
import {useAppStore} from '@/store/appStore';
import {useNavigation, useRoute} from '@react-navigation/native';
import {formatCurrentDateTime} from '@/utils/date';

export function TransactionFormScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const queryClient = useQueryClient();
  const selectedLedgerId = useAppStore((state) => state.selectedLedgerId);
  const selectedMonth = useAppStore((state) => state.selectedMonth);
  const transactionId = route.params?.transactionId as number | undefined;
  const [amount, setAmount] = useState('0');
  const [note, setNote] = useState('');
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [transactionDate, setTransactionDate] = useState(formatCurrentDateTime());
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);
  const [errorText, setErrorText] = useState('');

  const categoriesQuery = useQuery({
    queryKey: queryKeys.categories(type),
    queryFn: () => getCategories(type),
  });

  const tagsQuery = useQuery({
    queryKey: queryKeys.tags,
    queryFn: getTags,
  });

  const detailQuery = useQuery({
    queryKey: transactionId ? queryKeys.transactionDetail(transactionId) : ['transaction-detail-empty'],
    queryFn: () => getTransactionDetail(transactionId!),
    enabled: !!transactionId,
  });

  const availableCategories = useMemo(
    () => (categoriesQuery.data ?? []).flatMap((category) => [category, ...category.children]),
    [categoriesQuery.data],
  );

  const defaultCategoryId = useMemo(
    () => detailQuery.data?.categoryId ?? availableCategories[0]?.id ?? null,
    [categoriesQuery.data, detailQuery.data],
  );

  useEffect(() => {
    if (detailQuery.data) {
      setAmount(String(detailQuery.data.amount));
      setNote(detailQuery.data.note || '');
      setType(detailQuery.data.type as 'expense' | 'income');
      setTransactionDate(detailQuery.data.transactionDate);
      setSelectedCategoryId(detailQuery.data.categoryId);
      setSelectedTagIds(detailQuery.data.tagIds ?? []);
    }
  }, [detailQuery.data]);

  useEffect(() => {
    if (!selectedCategoryId && defaultCategoryId) {
      setSelectedCategoryId(defaultCategoryId);
    }
  }, [defaultCategoryId, selectedCategoryId]);

  useEffect(() => {
    setSelectedCategoryId(null);
  }, [type]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        ledgerId: selectedLedgerId!,
        type,
        amount: Number(amount),
        categoryId: selectedCategoryId!,
        note,
        transactionDate,
        tagIds: selectedTagIds,
      };
      if (transactionId) {
        return updateTransaction(transactionId, payload);
      }
      return createTransaction(payload);
    },
    onSuccess: () => {
      setErrorText('');
      Alert.alert('保存成功', transactionId ? '交易已更新' : '交易已创建');
      queryClient.invalidateQueries({queryKey: queryKeys.transactions({selectedLedgerId, selectedMonth, pageNo: 1, pageSize: 20})});
      queryClient.invalidateQueries({queryKey: queryKeys.dashboard({selectedLedgerId, selectedMonth})});
      queryClient.invalidateQueries({queryKey: queryKeys.budgetProgress({selectedLedgerId, selectedMonth})});
      queryClient.invalidateQueries({queryKey: queryKeys.trend({selectedLedgerId, type: 'expense', granularity: 'month', range: selectedMonth})});
      queryClient.invalidateQueries({queryKey: queryKeys.categoryRanking({selectedLedgerId, type: 'expense', granularity: 'month', range: selectedMonth})});
      navigation.goBack();
    },
    onError: (error) => {
      if (error instanceof ApiBusinessError) {
        setErrorText(error.message);
      } else {
        setErrorText('保存失败，请稍后重试');
      }
    },
  });

  return (
    <View style={{flex: 1, padding: 24, gap: 12}}>
      <Text style={{fontSize: 24, fontWeight: '600'}}>{transactionId ? '编辑交易' : '记一笔'}</Text>
      <Text>当前账本: {selectedLedgerId ?? '-'}</Text>
      <View style={{flexDirection: 'row', gap: 8}}>
        <Button title={type === 'expense' ? '✓ 支出' : '支出'} onPress={() => setType('expense')} disabled={saveMutation.isPending} />
        <Button title={type === 'income' ? '✓ 收入' : '收入'} onPress={() => setType('income')} disabled={saveMutation.isPending} />
      </View>
      <Text>选择分类</Text>
      <FlatList
        data={availableCategories}
        horizontal
        keyExtractor={(item) => String(item.id)}
        renderItem={({item}) => (
          <View style={{marginRight: 8}}>
            <Button
              title={selectedCategoryId === item.id ? `✓ ${item.name}` : item.name}
              onPress={() => setSelectedCategoryId(item.id)}
              disabled={saveMutation.isPending}
            />
          </View>
        )}
      />
      <Text>标签</Text>
      <FlatList
        data={tagsQuery.data ?? []}
        horizontal
        keyExtractor={(item) => String(item.id)}
        renderItem={({item}) => {
          const selected = selectedTagIds.includes(item.id);
          return (
            <View style={{marginRight: 8}}>
              <Button
                title={selected ? `✓ ${item.name}` : item.name}
                onPress={() =>
                  setSelectedTagIds((current) =>
                    selected ? current.filter((id) => id !== item.id) : [...current, item.id],
                  )
                }
                disabled={saveMutation.isPending}
              />
            </View>
          );
        }}
      />
      <TextInput
        value={amount}
        onChangeText={setAmount}
        placeholder="金额"
        keyboardType="numeric"
        style={{borderWidth: 1, padding: 12}}
        editable={!saveMutation.isPending}
      />
      <TextInput value={note} onChangeText={setNote} placeholder="备注" style={{borderWidth: 1, padding: 12}} editable={!saveMutation.isPending} />
      <TextInput
        value={transactionDate}
        onChangeText={setTransactionDate}
        placeholder="YYYY-MM-DD HH:mm:ss"
        style={{borderWidth: 1, padding: 12}}
        editable={!saveMutation.isPending}
      />
      {errorText ? <Text style={{color: '#DC2626'}}>{errorText}</Text> : null}
      <Button
        title={saveMutation.isPending ? '保存中...' : '保存'}
        onPress={() => saveMutation.mutate()}
        disabled={!selectedLedgerId || !selectedCategoryId || saveMutation.isPending}
      />
    </View>
  );
}
