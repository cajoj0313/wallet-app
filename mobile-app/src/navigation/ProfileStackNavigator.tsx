import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {ProfileScreen} from '@/screens/profile/ProfileScreen';
import {LedgerManageScreen} from '@/screens/profile/LedgerManageScreen';
import {CategoryManageScreen} from '@/screens/profile/CategoryManageScreen';
import {TagManageScreen} from '@/screens/profile/TagManageScreen';

const Stack = createNativeStackNavigator();

export function ProfileStackNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="ProfileHome" component={ProfileScreen} options={{title: '我的'}} />
      <Stack.Screen name="LedgerManage" component={LedgerManageScreen} options={{title: '账本管理'}} />
      <Stack.Screen name="CategoryManage" component={CategoryManageScreen} options={{title: '分类管理'}} />
      <Stack.Screen name="TagManage" component={TagManageScreen} options={{title: '标签管理'}} />
    </Stack.Navigator>
  );
}
