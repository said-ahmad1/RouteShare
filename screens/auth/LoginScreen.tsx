import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ActionButton } from '../../components/ActionButton';
import { FormInput } from '../../components/FormInput';
import { ScreenContainer } from '../../components/ScreenContainer';
import { palette, spacing, typography } from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import type { RootStackParamList } from '../../navigation/types';

type LoginScreenProps = NativeStackScreenProps<RootStackParamList, 'Login'>;

const keyboardBehavior = Platform.OS === 'ios' ? 'padding' : 'height';

export const LoginScreen = ({ navigation }: LoginScreenProps) => {
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async () => {
    try {
      setErrorMessage('');
      setIsSubmitting(true);
      if (!email.trim() || !password.trim()) {
        setErrorMessage('Please enter both your email and password.');
        return;
      }

      await login({ email, password });
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs' }],
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Please try again.';
      setErrorMessage(message);
      Alert.alert('Login failed', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView behavior={keyboardBehavior} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.hero}>
            <Text style={styles.kicker}>Welcome back</Text>
            <Text style={styles.title}>Pick up where your next shared ride left off.</Text>
            <Text style={styles.subtitle}>
              Log in with your account, or create a new profile in a few seconds.
            </Text>
          </View>

          <View style={styles.form}>
            <FormInput
              autoCapitalize="none"
              icon="mail-outline"
              keyboardType="email-address"
              label="Email"
              onChangeText={setEmail}
              placeholder="you@example.com"
              value={email}
            />
            <FormInput
              icon="lock-closed-outline"
              label="Password"
              onChangeText={setPassword}
              onToggleSecure={() => setIsPasswordVisible((currentState) => !currentState)}
              placeholder="Enter your password"
              secureTextEntry={!isPasswordVisible}
              secureVisible={isPasswordVisible}
              value={password}
            />

            {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

            <ActionButton
              icon="log-in-outline"
              loading={isSubmitting}
              onPress={handleLogin}
              title="Login"
            />
            <ActionButton
              icon="key-outline"
              onPress={() => navigation.navigate('ForgotPassword')}
              title="Forgot password"
              variant="secondary"
            />
            <ActionButton
              icon="person-add-outline"
              onPress={() => navigation.navigate('Register')}
              title="Create account"
              variant="ghost"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
  },
  hero: {
    gap: spacing.md,
    marginBottom: spacing.xxxl,
  },
  kicker: {
    color: palette.primary,
    fontSize: typography.caption,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  title: {
    color: palette.text,
    fontSize: typography.hero,
    fontWeight: '900',
    lineHeight: 40,
  },
  subtitle: {
    color: palette.textMuted,
    fontSize: typography.body,
    lineHeight: 23,
  },
  error: {
    color: palette.danger,
    fontSize: typography.caption,
    fontWeight: '700',
    lineHeight: 18,
  },
  form: {
    gap: spacing.lg,
  },
});
