import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { palette } from '../constants/theme';
import { getInitials } from '../utils/format';

type AvatarProps = {
  uri?: string;
  name: string;
  size?: number;
};

export const Avatar = ({ uri, name, size = 48 }: AvatarProps) => {
  const avatarStyle = {
    height: size,
    width: size,
    borderRadius: size / 2,
  };

  if (uri) {
    return <Image source={{ uri }} style={[styles.image, avatarStyle]} />;
  }

  return (
    <View style={[styles.fallback, avatarStyle]}>
      <Text style={styles.initials}>{getInitials(name)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  image: {
    backgroundColor: palette.surfaceAlt,
  },
  fallback: {
    alignItems: 'center',
    backgroundColor: palette.primarySoft,
    borderWidth: 1,
    borderColor: palette.border,
    justifyContent: 'center',
  },
  initials: {
    color: palette.primaryDark,
    fontSize: 16,
    fontWeight: '700',
  },
});
