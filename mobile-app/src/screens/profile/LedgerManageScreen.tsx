import React, {useState} from 'react';
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {Alert, Button, FlatList, Text, TextInput, View} from 'react-native';
import {ApiBusinessError} from '@/api/client';
import {createLedger, deleteLedger, getLedgers, updateLedger} from '@/api/ledger';
import {ErrorState, LoadingState} from '@/components/ScreenState';
import {queryKeys} from '@/constants/queryKeys';

export function LedgerManageScreen() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [errorText, setErrorText] = useState('');

  const ledgersQuery = useQuery({
    queryKey: queryKeys.ledgers,
    queryFn: getLedgers,
  });

  const createMutation = useMutation({
    mutationFn: () => createLedger({name, color: '#3B82F6'}),
    onSuccess: () => {
      setName('');
      setErrorText('');
      queryClient.invalidateQueries({queryKey: queryKeys.ledgers});
      Alert.alert('新增成功', '账本已创建');
    },
    onError: (error) => {
      setErrorText(error instanceof ApiBusinessError ? error.message : '新增账本失败');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (id: number) => updateLedger(id, {name, color: '#3B82F6'}),
    onSuccess: () => {
      setName('');
      setEditingId(null);
      setErrorText('');
      queryClient.invalidateQueries({queryKey: queryKeys.ledgers});
      Alert.alert('保存成功', '账本已更新');
    },
    onError: (error) => {
      setErrorText(error instanceof ApiBusinessError ? error.message : '修改账本失败');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteLedger(id),
    onSuccess: () => {
      setErrorText('');
      queryClient.invalidateQueries({queryKey: queryKeys.ledgers});
      Alert.alert('删除成功', '账本已删除');
    },
    onError: (error) => {
      setErrorText(error instanceof ApiBusinessError ? error.message : '删除账本失败');
    },
  });

  if (ledgersQuery.isLoading) {
    return <LoadingState text="账本加载中..." />;
  }

  if (ledgersQuery.isError) {
    return <ErrorState text="账本加载失败" />;
  }

  return (
    <View style={{flex: 1, padding: 16, gap: 12}}>
      <Text style={{fontSize: 24, fontWeight: '600'}}>账本管理</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="新账本名称"
        style={{borderWidth: 1, padding: 12}}
        editable={!createMutation.isPending && !updateMutation.isPending}
      />
      {errorText ? <Text style={{color: '#DC2626'}}>{errorText}</Text> : null}
      <Button
        title={createMutation.isPending || updateMutation.isPending ? '提交中...' : editingId ? '保存修改' : '新增账本'}
        onPress={() => (editingId ? updateMutation.mutate(editingId) : createMutation.mutate())}
        disabled={!name.trim() || createMutation.isPending || updateMutation.isPending || deleteMutation.isPending}
      />
      {editingId ? (
        <Button
          title="取消编辑"
          onPress={() => {
            setEditingId(null);
            setName('');
            setErrorText('');
          }}
          disabled={createMutation.isPending || updateMutation.isPending}
        />
      ) : null}
      <FlatList
        data={ledgersQuery.data ?? []}
        keyExtractor={(item) => String(item.id)}
        renderItem={({item}) => (
          <View style={{paddingVertical: 12, borderBottomWidth: 1, gap: 8}}>
            <Text>{item.name}</Text>
            <Text>{item.description || '-'}</Text>
            <View style={{flexDirection: 'row', gap: 8}}>
              <Button
                title="编辑"
                onPress={() => {
                  setEditingId(item.id);
                  setName(item.name);
                  setErrorText('');
                }}
                disabled={createMutation.isPending || updateMutation.isPending || deleteMutation.isPending}
              />
              <Button
                title={deleteMutation.isPending ? '删除中...' : '删除'}
                onPress={() =>
                  Alert.alert('确认删除', `确定删除账本「${item.name}」吗？`, [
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
