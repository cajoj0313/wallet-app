import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {DashboardScreen} from '@/screens/dashboard/DashboardScreen';
import {ChartScreen} from '@/screens/chart/ChartScreen';
import {BudgetScreen} from '@/screens/budget/BudgetScreen';
import {ProfileStackNavigator} from './ProfileStackNavigator';
import {TransactionStackNavigator} from './TransactionStackNavigator';

const Tab = createBottomTabNavigator();

export function MainTabNavigator() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Transactions" component={TransactionStackNavigator} options={{headerShown: false}} />
      <Tab.Screen name="Charts" component={ChartScreen} />
      <Tab.Screen name="Budget" component={BudgetScreen} />
      <Tab.Screen name="Profile" component={ProfileStackNavigator} options={{headerShown: false}} />
    </Tab.Navigator>
  );
}
