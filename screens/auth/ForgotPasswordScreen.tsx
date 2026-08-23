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

type ForgotPasswordScreenProps = NativeStackScreenProps<RootStackParamList, 'ForgotPassword'>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const keyboardBehavior = Platform.OS === 'ios' ? 'padding' : 'height';

export const ForgotPasswordScreen = ({ navigation }: ForgotPasswordScreenProps) => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const handleRequestReset = async () => {
    const trimmedEmail = email.trim();
    if (!emailPattern.test(trimmedEmail)) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }

    try {
      setIsSubmitting(true);
      setStatusMessage('');
      const response = await authApi.requestPasswordReset({ email: trimmedEmail });
      setStatusMessage(response.message);

      if (response.resetToken) {
        navigation.navigate('ResetPassword', {
          token: response.resetToken,
          email: trimmedEmail,
        });
        return;
      }

      Alert.alert('Check your email', response.message);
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
            <Text style={styles.kicker}>Password reset</Text>
            <Text style={styles.title}>Get back into your Routeshare account.</Text>
            <Text style={styles.subtitle}>
              Enter your account email and we will send a reset link if the account exists.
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

            {statusMessage ? <Text style={styles.status}>{statusMessage}</Text> : null}

            <ActionButton
              icon="mail-unread-outline"
              loading={isSubmitting}
              onPress={handleRequestReset}
              title="Send reset link"
            />
            <ActionButton
              icon="key-outline"
              onPress={() => navigation.navigate('ResetPassword')}
              title="Enter reset code"
              variant="secondary"
            />
            <ActionButton
              icon="arrow-back-outline"
              onPress={() => navigation.goBack()}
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
    lineHeight: 23,
  },
  form: {
    gap: spacing.lg,
  },
  status: {
    color: palette.success,
    fontSize: typography.caption,
    fontWeight: '700',
    lineHeight: 18,
  },
});
