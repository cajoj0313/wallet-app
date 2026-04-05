import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {TransactionListScreen} from '@/screens/transaction/TransactionListScreen';
import {TransactionFormScreen} from '@/screens/transaction/TransactionFormScreen';

const Stack = createNativeStackNavigator();

export function TransactionStackNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="TransactionList" component={TransactionListScreen} options={{title: '交易'}} />
      <Stack.Screen name="TransactionForm" component={TransactionFormScreen} options={{title: '记一笔'}} />
    </Stack.Navigator>
  );
}
