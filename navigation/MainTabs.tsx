import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PostTabBarButton } from '../components/PostTabBarButton';
import { palette, spacing } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { HomeScreen } from '../screens/main/HomeScreen';
import { NotificationsScreen } from '../screens/main/NotificationsScreen';
import { PostRideScreen } from '../screens/main/PostRideScreen';
import { ProfileScreen } from '../screens/main/ProfileScreen';
import { SearchScreen } from '../screens/main/SearchScreen';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabs = () => {
  const { unreadNotifications } = useApp();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: palette.primary,
        tabBarInactiveTintColor: palette.textMuted,
        tabBarStyle: {
          backgroundColor: palette.surface,
          borderTopColor: palette.border,
          height: 86 + insets.bottom,
          paddingBottom: spacing.md + insets.bottom,
          paddingTop: spacing.md,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '700',
        },
        tabBarIcon: ({ color, size, focused }) => {
          switch (route.name) {
            case 'Home':
              return <Ionicons color={color} name={focused ? 'home' : 'home-outline'} size={size} />;
            case 'Search':
              return <Ionicons color={color} name={focused ? 'search' : 'search-outline'} size={size} />;
            case 'Notifications':
              return (
                <Ionicons
                  color={color}
                  name={focused ? 'notifications' : 'notifications-outline'}
                  size={size}
                />
              );
            case 'Profile':
              return <Ionicons color={color} name={focused ? 'person' : 'person-outline'} size={size} />;
            case 'PostRide':
              return (
                <MaterialCommunityIcons color={palette.surface} name="plus" size={size + 4} />
              );
            default:
              return null;
          }
        },
      })}>
      <Tab.Screen component={HomeScreen} name="Home" options={{ title: 'Home' }} />
      <Tab.Screen component={SearchScreen} name="Search" options={{ title: 'Search' }} />
      <Tab.Screen
        component={PostRideScreen}
        name="PostRide"
        options={{
          title: 'Post',
          tabBarButton: (props) => <PostTabBarButton {...props} />,
        }}
      />
      <Tab.Screen
        component={NotificationsScreen}
        name="Notifications"
        options={{
          title: 'Notifications',
          tabBarBadge: unreadNotifications ? (unreadNotifications > 9 ? '9+' : unreadNotifications) : undefined,
        }}
      />
      <Tab.Screen component={ProfileScreen} name="Profile" options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
};
