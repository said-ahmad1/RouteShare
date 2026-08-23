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

import { authApi } from '../../api/auth';
import { ActionButton } from '../../components/ActionButton';
import { FormInput } from '../../components/FormInput';
import { ScreenContainer } from '../../components/ScreenContainer';
import { palette, spacing, typography } from '../../constants/theme';
import type { RootStackParamList } from '../../navigation/types';

type ResetPasswordScreenProps = NativeStackScreenProps<RootStackParamList, 'ResetPassword'>;

const keyboardBehavior = Platform.OS === 'ios' ? 'padding' : 'height';

export const ResetPasswordScreen = ({ navigation, route }: ResetPasswordScreenProps) => {
  const [token, setToken] = useState(route.params?.token ?? '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleResetPassword = async () => {
    const trimmedToken = token.trim();
    if (!trimmedToken) {
      Alert.alert('Missing reset code', 'Please enter the reset code from your email.');
      return;
    }

    if (password.length < 8) {
      Alert.alert('Password too short', 'Password must be at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Passwords do not match', 'Please make sure both password fields are identical.');
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await authApi.resetPassword({
        token: trimmedToken,
        password,
        confirmPassword,
      });

      Alert.alert('Password updated', response.message);
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (error) {
      Alert.alert('Reset failed', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView behavior={keyboardBehavior} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.hero}>
            <Text style={styles.kicker}>New password</Text>
            <Text style={styles.title}>Choose a password for your next login.</Text>
            {route.params?.email ? <Text style={styles.subtitle}>{route.params.email}</Text> : null}
          </View>

          <View style={styles.form}>
            <FormInput
              autoCapitalize="none"
              icon="key-outline"
              label="Reset code"
              onChangeText={setToken}
              placeholder="Paste your reset code"
              value={token}
            />
            <FormInput
              icon="lock-closed-outline"
              label="New password"
              onChangeText={setPassword}
              onToggleSecure={() => setIsPasswordVisible((currentState) => !currentState)}
              placeholder="Enter a new password"
              secureTextEntry={!isPasswordVisible}
              secureVisible={isPasswordVisible}
              value={password}
            />
            <FormInput
              icon="shield-checkmark-outline"
              label="Confirm new password"
              onChangeText={setConfirmPassword}
              onToggleSecure={() => setIsConfirmPasswordVisible((currentState) => !currentState)}
              placeholder="Confirm your new password"
              secureTextEntry={!isConfirmPasswordVisible}
              secureVisible={isConfirmPasswordVisible}
              value={confirmPassword}
            />

            <ActionButton
              icon="checkmark-circle-outline"
              loading={isSubmitting}
              onPress={handleResetPassword}
              title="Reset password"
            />
            <ActionButton
              icon="arrow-back-outline"
              onPress={() => navigation.navigate('Login')}
              title="Back to login"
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
    fontSize: typography.title,
    fontWeight: '900',
    lineHeight: 34,
  },
  subtitle: {
    color: palette.textMuted,
    fontSize: typography.body,
  },
  form: {
    gap: spacing.lg,
  },
});
