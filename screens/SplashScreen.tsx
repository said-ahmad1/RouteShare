import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { palette, radius, spacing, typography } from '../constants/theme';
import { useApp } from '../context/AppContext';
import type { RootStackParamList } from '../navigation/types';

type SplashScreenProps = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export const SplashScreen = ({ navigation }: SplashScreenProps) => {
  const { isAuthenticated, isBootstrapping } = useApp();
  const mountedAt = useRef(Date.now());

  useEffect(() => {
    if (isBootstrapping) {
      return;
    }

    const elapsed = Date.now() - mountedAt.current;
    const remaining = Math.max(0, 2000 - elapsed);

    const timeoutId = setTimeout(() => {
      navigation.replace(isAuthenticated ? 'MainTabs' : 'Login');
    }, remaining);

    return () => clearTimeout(timeoutId);
  }, [isAuthenticated, isBootstrapping, navigation]);

  return (
    <View style={styles.container}>
      <View style={styles.glowOne} />
      <View style={styles.glowTwo} />

      <View style={styles.logoShell}>
        <View style={styles.logoCore}>
          <Ionicons color={palette.surface} name="car-sport" size={54} />
        </View>
      </View>

      <Text style={styles.title}>Routeshare</Text>
      <Text style={styles.subtitle}>City-to-city rides, shared simply.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: palette.background,
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xxxl,
  },
  glowOne: {
    backgroundColor: '#DDF4E6',
    borderRadius: 160,
    height: 220,
    left: -30,
    position: 'absolute',
    top: 80,
    width: 220,
  },
  glowTwo: {
    backgroundColor: '#F9ECCC',
    borderRadius: 140,
    bottom: 90,
    height: 180,
    position: 'absolute',
    right: -20,
    width: 180,
  },
  logoShell: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#E3EFE8',
    height: 132,
    justifyContent: 'center',
    marginBottom: spacing.xl,
    width: 132,
  },
  logoCore: {
    alignItems: 'center',
    backgroundColor: palette.primary,
    borderRadius: 38,
    height: 76,
    justifyContent: 'center',
    width: 76,
  },
  title: {
    color: palette.text,
    fontSize: typography.hero,
    fontWeight: '900',
    letterSpacing: -0.7,
  },
  subtitle: {
    color: palette.textMuted,
    fontSize: typography.subheading,
    marginTop: spacing.sm,
  },
});
