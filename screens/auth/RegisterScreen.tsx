import * as ImagePicker from 'expo-image-picker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ActionButton } from '../../components/ActionButton';
import { Avatar } from '../../components/Avatar';
import { FormInput } from '../../components/FormInput';
import { ScreenContainer } from '../../components/ScreenContainer';
import { palette, radius, spacing, typography } from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import type { RootStackParamList } from '../../navigation/types';

type RegisterScreenProps = NativeStackScreenProps<RootStackParamList, 'Register'>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const keyboardBehavior = Platform.OS === 'ios' ? 'padding' : 'height';

export const RegisterScreen = ({ navigation }: RegisterScreenProps) => {
  const { register } = useApp();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [photoUri, setPhotoUri] = useState<string | undefined>();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePhotoPick = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Photo access needed', 'Please allow photo library access to add a profile picture.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0]?.uri);
    }
  };

  const handleRegister = async () => {
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedEmail || !password.trim()) {
      Alert.alert('Missing details', 'Please fill in your name, email, and password.');
      return;
    }

    if (trimmedName.length < 2) {
      Alert.alert('Name too short', 'Please enter at least 2 characters for your name.');
      return;
    }

    if (!emailPattern.test(trimmedEmail)) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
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
      await register({
        fullName: trimmedName,
        email: trimmedEmail,
        password,
        confirmPassword,
        photoUri,
      });
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs' }],
      });
    } catch (error) {
      Alert.alert('Registration failed', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView behavior={keyboardBehavior} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.hero}>
            <Text style={styles.kicker}>Create your account</Text>
            <Text style={styles.title}>Set up Routeshare and start posting or joining rides.</Text>
          </View>

          <Pressable onPress={handlePhotoPick} style={styles.photoCard}>
            <Avatar name={fullName || 'New User'} size={84} uri={photoUri} />
            <View style={styles.photoText}>
              <Text style={styles.photoTitle}>Add profile photo</Text>
              <Text style={styles.photoSubtitle}>Optional, but it helps people trust the ride faster.</Text>
            </View>
          </Pressable>

          <View style={styles.form}>
            <FormInput
              icon="person-outline"
              label="Full name"
              onChangeText={setFullName}
              placeholder="Enter your full name"
              value={fullName}
            />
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
              placeholder="Create a password"
              secureTextEntry={!isPasswordVisible}
              secureVisible={isPasswordVisible}
              value={password}
            />
            <FormInput
              icon="shield-checkmark-outline"
              label="Confirm password"
              onChangeText={setConfirmPassword}
              onToggleSecure={() => setIsConfirmPasswordVisible((currentState) => !currentState)}
              placeholder="Confirm your password"
              secureTextEntry={!isConfirmPasswordVisible}
              secureVisible={isConfirmPasswordVisible}
              value={confirmPassword}
            />

            <ActionButton
              icon="checkmark-circle-outline"
              loading={isSubmitting}
              onPress={handleRegister}
              title="Register"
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
    paddingVertical: spacing.xxxl,
  },
  hero: {
    gap: spacing.md,
    marginBottom: spacing.xxl,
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
  photoCard: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.xxl,
    padding: spacing.lg,
  },
  photoText: {
    flex: 1,
    gap: spacing.xs,
  },
  photoTitle: {
    color: palette.text,
    fontSize: typography.subheading,
    fontWeight: '800',
  },
  photoSubtitle: {
    color: palette.textMuted,
    fontSize: typography.body,
    lineHeight: 21,
  },
  form: {
    gap: spacing.lg,
  },
});
