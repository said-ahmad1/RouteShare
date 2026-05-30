import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { AppNotification } from '../types';
import { formatRelativeTime } from '../utils/format';
import { Avatar } from './Avatar';
import { palette, radius, spacing } from '../constants/theme';

type NotificationRowProps = {
  notification: AppNotification;
};

const notificationIcons = {
  message: <Ionicons color={palette.primary} name="chatbubble-ellipses-outline" size={18} />,
  interest: <Ionicons color={palette.warning} name="sparkles-outline" size={18} />,
  ride: <MaterialCommunityIcons color={palette.primary} name="car-outline" size={18} />,
  system: <Ionicons color={palette.textMuted} name="notifications-outline" size={18} />,
};

export const NotificationRow = ({ notification }: NotificationRowProps) => (
  <View style={[styles.row, !notification.isRead && styles.unreadRow]}>
    <Avatar
      name={notification.actor?.fullName ?? 'Routeshare'}
      size={46}
      uri={notification.actor?.photoUri}
    />
    <View style={styles.content}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>{notification.title}</Text>
        {!notification.isRead ? <View style={styles.unreadDot} /> : null}
      </View>
      <Text style={styles.body}>{notification.body}</Text>
      <View style={styles.footer}>
        <View style={styles.typePill}>{notificationIcons[notification.type]}</View>
        <Text style={styles.time}>{formatRelativeTime(notification.createdAt)}</Text>
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  row: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
    padding: spacing.lg,
  },
  unreadRow: {
    borderColor: '#CBE8D7',
    borderWidth: 1,
  },
  content: {
    flex: 1,
    gap: spacing.sm,
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  title: {
    color: palette.text,
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
  },
  unreadDot: {
    backgroundColor: palette.primary,
    borderRadius: radius.pill,
    height: 8,
    width: 8,
  },
  body: {
    color: palette.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  typePill: {
    alignItems: 'center',
    backgroundColor: palette.surfaceAlt,
    borderRadius: radius.pill,
    height: 30,
    justifyContent: 'center',
    width: 30,
  },
  time: {
    color: palette.textMuted,
    fontSize: 13,
  },
});
