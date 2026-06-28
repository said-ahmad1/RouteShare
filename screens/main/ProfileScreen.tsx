import * as ImagePicker from 'expo-image-picker';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  Platform,
  useWindowDimensions,
  View,
} from 'react-native';

import { ActionButton } from '../../components/ActionButton';
import { Avatar } from '../../components/Avatar';
import { EmptyState } from '../../components/EmptyState';
import { FormInput } from '../../components/FormInput';
import { RideCard } from '../../components/RideCard';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import { palette, radius, spacing, typography } from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import type { RidePost } from '../../types';
import type { NavigationProp } from '@react-navigation/native';
import type { MainTabParamList, RootStackParamList } from '../../navigation/types';

type ProfileScreenProps = BottomTabScreenProps<MainTabParamList, 'Profile'>;

const keyboardBehavior = Platform.OS === 'ios' ? 'padding' : 'height';

export const ProfileScreen = ({ navigation }: ProfileScreenProps) => {
  const { currentUser, myRides, logout, updateProfile, deleteRide } = useApp();
  const { width } = useWindowDimensions();
  const isCompact = width < 380;
  const [isEditVisible, setIsEditVisible] = useState(false);
  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [email, setEmail] = useState(currentUser?.email ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const [isUpdatingPhoto, setIsUpdatingPhoto] = useState(false);
  const [deletingRideId, setDeletingRideId] = useState<string | null>(null);

  if (!currentUser) {
    return (
      <ScreenContainer>
        <EmptyState
          description="Log in to manage your profile and your posted rides."
          icon="person-circle-outline"
          title="No active session"
        />
      </ScreenContainer>
    );
  }

  const openEditModal = () => {
    setFullName(currentUser.fullName);
    setEmail(currentUser.email);
    setIsEditVisible(true);
  };

  const openRideDetails = (ride: RidePost) => {
    (navigation.getParent() as NavigationProp<RootStackParamList> | undefined)?.navigate('RideDetails', {
      rideId: ride.id,
      ride,
    });
  };

  const handleDeleteRide = (ride: RidePost) => {
    Alert.alert('Delete post', 'This ride will be removed from the feed.', [
      { style: 'cancel', text: 'Cancel' },
      {
        style: 'destructive',
        text: 'Delete',
        onPress: () => {
          void (async () => {
            try {
              setDeletingRideId(ride.id);
              await deleteRide(ride.id);
            } catch (error) {
              Alert.alert('Unable to delete post', error instanceof Error ? error.message : 'Please try again.');
            } finally {
              setDeletingRideId((currentValue) => (currentValue === ride.id ? null : currentValue));
            }
          })();
        },
      },
    ]);
  };

  const handlePhotoChange = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Photo access needed', 'Please allow access so you can change your profile photo.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled) {
      return;
    }

    try {
      setIsUpdatingPhoto(true);
      await updateProfile({
        fullName: currentUser.fullName,
        email: currentUser.email,
        photoUri: result.assets[0]?.uri,
      });
    } catch (error) {
      Alert.alert('Unable to update photo', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setIsUpdatingPhoto(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setIsSaving(true);
      await updateProfile({
        fullName: fullName.trim(),
        email: email.trim(),
        photoUri: currentUser.photoUri,
      });
      setIsEditVisible(false);
    } catch (error) {
      Alert.alert('Unable to save profile', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to sign out of Routeshare?', [
      { style: 'cancel', text: 'Cancel' },
      {
        style: 'destructive',
        text: 'Logout',
        onPress: () => {
          void (async () => {
            await logout();
            (navigation.getParent() as NavigationProp<RootStackParamList> | undefined)?.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            });
          })();
        },
      },
    ]);
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          subtitle="Update your details, manage your ride posts, and keep your account ready for the next trip."
          title="Profile"
        />

        <View style={styles.profileCard}>
          <Pressable onPress={handlePhotoChange} style={styles.avatarWrap}>
            <Avatar name={currentUser.fullName} size={96} uri={currentUser.photoUri} />
            <View style={styles.cameraBadge}>
              <Ionicons
                color={palette.surface}
                name={isUpdatingPhoto ? 'sync-outline' : 'camera-outline'}
                size={16}
              />
            </View>
          </Pressable>

          <Text style={styles.name}>{currentUser.fullName}</Text>
          <Text style={styles.email}>{currentUser.email}</Text>

          <View style={[styles.actions, isCompact && styles.actionsStack]}>
            <ActionButton
              compact
              icon="create-outline"
              onPress={openEditModal}
              title="Edit profile"
              variant="secondary"
              style={isCompact ? styles.actionFullWidth : styles.actionGrow}
            />
            <ActionButton
              compact
              icon="log-out-outline"
              onPress={handleLogout}
              title="Logout"
              variant="danger"
              style={isCompact ? styles.actionFullWidth : styles.actionGrow}
            />
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>My posted rides</Text>
          <Text style={styles.sectionCount}>{myRides.length} total</Text>
        </View>

        {myRides.length ? (
          myRides.map((ride) => (
            <View key={ride.id} style={styles.rideItem}>
              <RideCard
                onPress={() => openRideDetails(ride)}
                ride={ride}
                showMessageButton={false}
                style={styles.profileRideCard}
              />
              <ActionButton
                compact
                icon="trash-outline"
                loading={deletingRideId === ride.id}
                onPress={() => handleDeleteRide(ride)}
                title="Delete post"
                variant="danger"
                style={styles.deleteButton}
              />
            </View>
          ))
        ) : (
          <EmptyState
            description="Once you publish a ride, it will show up here."
            icon="car-outline"
            title="No posted rides yet"
          />
        )}
      </ScrollView>

      <Modal
        animationType="fade"
        onRequestClose={() => setIsEditVisible(false)}
        transparent
        visible={isEditVisible}>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={keyboardBehavior} style={styles.modalKeyboardWrap}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Edit profile</Text>
              <View style={styles.modalForm}>
                <FormInput
                  icon="person-outline"
                  label="Full name"
                  onChangeText={setFullName}
                  placeholder="Your full name"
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
              </View>
              <ActionButton
                icon="save-outline"
                loading={isSaving}
                onPress={handleSaveProfile}
                title="Save changes"
              />
              <ActionButton
                icon="close-outline"
                onPress={() => setIsEditVisible(false)}
                title="Cancel"
                variant="ghost"
              />
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 140,
    paddingTop: spacing.md,
  },
  profileCard: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    gap: spacing.md,
    marginBottom: spacing.xxl,
    padding: spacing.xl,
  },
  avatarWrap: {
    marginBottom: spacing.sm,
  },
  cameraBadge: {
    alignItems: 'center',
    backgroundColor: palette.primary,
    borderRadius: radius.pill,
    bottom: 0,
    height: 32,
    justifyContent: 'center',
    position: 'absolute',
    right: 0,
    width: 32,
  },
  name: {
    color: palette.text,
    fontSize: typography.heading,
    fontWeight: '800',
  },
  email: {
    color: palette.textMuted,
    fontSize: typography.body,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  actionsStack: {
    flexDirection: 'column',
    width: '100%',
  },
  actionGrow: {
    flex: 1,
  },
  actionFullWidth: {
    width: '100%',
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    color: palette.text,
    fontSize: typography.heading,
    fontWeight: '800',
  },
  sectionCount: {
    color: palette.textMuted,
    fontSize: typography.body,
  },
  rideItem: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  profileRideCard: {
    marginBottom: 0,
  },
  deleteButton: {
    alignSelf: 'flex-start',
  },
  modalOverlay: {
    alignItems: 'center',
    backgroundColor: palette.overlay,
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  modalKeyboardWrap: {
    flex: 1,
    justifyContent: 'center',
    width: '100%',
  },
  modalCard: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    gap: spacing.lg,
    padding: spacing.xl,
    width: '100%',
  },
  modalTitle: {
    color: palette.text,
    fontSize: typography.heading,
    fontWeight: '800',
  },
  modalForm: {
    gap: spacing.lg,
  },
});
