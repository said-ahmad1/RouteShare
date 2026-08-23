import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import { palette } from '../constants/theme';
import { ChatScreen } from '../screens/chat/ChatScreen';
import { InboxScreen } from '../screens/chat/InboxScreen';
import { ForgotPasswordScreen } from '../screens/auth/ForgotPasswordScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { ResetPasswordScreen } from '../screens/auth/ResetPasswordScreen';
import { RideDetailsScreen } from '../screens/main/RideDetailsScreen';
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
    <Stack.Screen component={ForgotPasswordScreen} name="ForgotPassword" />
    <Stack.Screen component={ResetPasswordScreen} name="ResetPassword" />
    <Stack.Screen component={MainTabs} name="MainTabs" />
    <Stack.Screen component={InboxScreen} name="Inbox" />
    <Stack.Screen component={RideDetailsScreen} name="RideDetails" />
    <Stack.Screen component={ChatScreen} name="Chat" />
  </Stack.Navigator>
);
