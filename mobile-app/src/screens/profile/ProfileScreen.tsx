import React from 'react';
import {useQuery} from '@tanstack/react-query';
import {Button, Text, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {getMe, logout} from '@/api/auth';
import {ApiBusinessError} from '@/api/client';
import {ErrorState, LoadingState} from '@/components/ScreenState';
import {queryKeys} from '@/constants/queryKeys';
import {useAuthStore} from '@/store/authStore';

export function ProfileScreen() {
  const navigation = useNavigation<any>();
  const refreshTokenValue = useAuthStore((state) => state.refreshToken);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const meQuery = useQuery({
    queryKey: queryKeys.me,
    queryFn: getMe,
  });

  const handleLogout = async () => {
    try {
      if (refreshTokenValue) {
        await logout(refreshTokenValue);
      }
    } catch (error) {
      if (!(error instanceof ApiBusinessError)) {
        console.warn('logout failed', error);
      }
    } finally {
      clearAuth();
    }
  };

  if (meQuery.isLoading) {
    return <LoadingState text="用户信息加载中..." />;
  }

  if (meQuery.isError) {
    return <ErrorState text="用户信息加载失败" />;
  }

  return (
    <View style={{flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12}}>
      <Text style={{fontSize: 24, fontWeight: '600'}}>我的</Text>
      <Text>用户名: {meQuery.data?.username ?? '-'}</Text>
      <Text>昵称: {meQuery.data?.nickname ?? '-'}</Text>
      <Button title="账本管理" onPress={() => navigation.navigate('LedgerManage')} />
      <Button title="分类管理" onPress={() => navigation.navigate('CategoryManage')} />
      <Button title="标签管理" onPress={() => navigation.navigate('TagManage')} />
      <Button title="退出登录" onPress={handleLogout} />
    </View>
  );
}
