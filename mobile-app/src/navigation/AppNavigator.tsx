import React from 'react';
import {AuthNavigator} from './AuthNavigator';
import {MainTabNavigator} from './MainTabNavigator';
import {useAuthStore} from '@/store/authStore';

export function AppNavigator() {
  const authenticated = useAuthStore((state) => state.authenticated);
  return authenticated ? <MainTabNavigator /> : <AuthNavigator />;
}
