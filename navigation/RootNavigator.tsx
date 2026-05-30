import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import { palette } from '../constants/theme';
import { ChatScreen } from '../screens/chat/ChatScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { SplashScreen } from '../screens/SplashScreen';
import { MainTabs } from './MainTabs';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator = () => (
  <Stack.Navigator
    initialRouteName="Splash"
    screenOptions={{
      headerShown: false,
      contentStyle: { backgroundColor: palette.background },
    }}>
    <Stack.Screen component={SplashScreen} name="Splash" />
    <Stack.Screen component={LoginScreen} name="Login" />
    <Stack.Screen component={RegisterScreen} name="Register" />
    <Stack.Screen component={MainTabs} name="MainTabs" />
    <Stack.Screen component={ChatScreen} name="Chat" />
  </Stack.Navigator>
);
