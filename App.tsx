import { NavigationContainer, type LinkingOptions } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { navigationTheme } from './constants/theme';
import { AppProvider } from './context/AppContext';
import type { RootStackParamList } from './navigation/types';
import { RootNavigator } from './navigation/RootNavigator';

const linking = {
  prefixes: ['routeshare://'],
  config: {
    screens: {
      ResetPassword: 'reset-password',
    },
  },
} satisfies LinkingOptions<RootStackParamList>;

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppProvider>
          <NavigationContainer linking={linking} theme={navigationTheme}>
            <StatusBar style="dark" />
            <RootNavigator />
          </NavigationContainer>
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
