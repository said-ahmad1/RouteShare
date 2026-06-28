import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
  type TextInputProps,
} from 'react-native';

import { mapsApi } from '../api/maps';
import { palette, radius, spacing, typography } from '../constants/theme';
import type { LocationSelection, LocationSuggestion } from '../types';
import { FormInput } from './FormInput';

type ReverseGeocodePlace = {
  name?: string | null;
  street?: string | null;
  district?: string | null;
  city?: string | null;
  region?: string | null;
  country?: string | null;
};

type ExpoLocationModule = typeof import('expo-location');

const loadLocationModule = async (): Promise<ExpoLocationModule | null> => {
  try {
    return await import('expo-location');
  } catch {
    return null;
  }
};

type LocationSearchFieldProps = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  placeholder: string;
  value: LocationSelection;
  onChange: (nextValue: LocationSelection) => void;
  helperText?: string;
  allowCurrentLocation?: boolean;
  onIconPress?: () => void;
  iconAccessibilityLabel?: string;
  inputProps?: Omit<TextInputProps, 'value' | 'onChangeText'>;
};

const toLocationLabel = (place?: ReverseGeocodePlace) => {
  if (!place) {
    return 'Current location';
  }

  const parts = [place.name, place.street, place.district, place.city, place.region, place.country].filter(
    Boolean
  );

  return parts.length ? parts.join(', ') : 'Current location';
};

export const LocationSearchField = ({
  label,
  icon,
  placeholder,
  value,
  onChange,
  helperText,
  allowCurrentLocation = true,
  onIconPress,
  iconAccessibilityLabel,
  inputProps,
}: LocationSearchFieldProps) => {
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [isResolvingSelection, setIsResolvingSelection] = useState(false);
  const [isUsingCurrentLocation, setIsUsingCurrentLocation] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLocationModuleAvailable, setIsLocationModuleAvailable] = useState<boolean | null>(null);

  const query = value.text.trim();
  const suggestionsVisible = isFocused && showSuggestions && query.length >= 2;

  useEffect(() => {
    if (!allowCurrentLocation) {
      setIsLocationModuleAvailable(false);
      return;
    }

    let isActive = true;

    void (async () => {
      const locationModule = await loadLocationModule();
      if (isActive) {
        setIsLocationModuleAvailable(Boolean(locationModule));
      }
    })();

    return () => {
      isActive = false;
    };
  }, [allowCurrentLocation]);

  useEffect(() => {
    if (!suggestionsVisible) {
      setSuggestions([]);
      setIsLoadingSuggestions(false);
      return;
    }

    let isActive = true;
    const timer = setTimeout(() => {
      void (async () => {
        try {
          setIsLoadingSuggestions(true);
          const nextSuggestions = await mapsApi.suggestLocations(query, 6);
          if (isActive) {
            setSuggestions(nextSuggestions);
          }
        } catch {
          if (isActive) {
            setSuggestions([]);
          }
        } finally {
          if (isActive) {
            setIsLoadingSuggestions(false);
          }
        }
      })();
    }, 250);

    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [query, suggestionsVisible]);

  const handleChangeText = (nextText: string) => {
    onChange({
      text: nextText,
      source: 'manual',
    });
    setShowSuggestions(true);
  };

  const handleSelectSuggestion = async (suggestion: LocationSuggestion) => {
    setShowSuggestions(false);
    setSuggestions([]);

    if (typeof suggestion.latitude === 'number' && typeof suggestion.longitude === 'number') {
      onChange({
        text: suggestion.description,
        latitude: suggestion.latitude,
        longitude: suggestion.longitude,
        placeId: suggestion.placeId,
        source: 'suggestion',
      });
      return;
    }

    try {
      setIsResolvingSelection(true);
      const resolved = await mapsApi.resolveLocation({
        query: suggestion.description,
        placeId: suggestion.placeId,
      });

      onChange({
        text: resolved.label,
        latitude: resolved.latitude,
        longitude: resolved.longitude,
        placeId: resolved.placeId,
        source: 'suggestion',
      });
    } catch (error) {
      Alert.alert('Unable to load location', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setIsResolvingSelection(false);
    }
  };

  const handleUseCurrentLocation = async () => {
    try {
      const locationModule = await loadLocationModule();
      if (!locationModule) {
        Alert.alert(
          'Current location unavailable',
          'This app build does not include the location module yet. You can still type a location or choose a suggestion.'
        );
        return;
      }

      setIsUsingCurrentLocation(true);
      const permission = await locationModule.requestForegroundPermissionsAsync();

      if (!permission.granted) {
        Alert.alert('Location access needed', 'Please allow location access to use your current position.');
        return;
      }

      const position = await locationModule.getCurrentPositionAsync({
        accuracy: locationModule.Accuracy.Balanced,
      });
      const [place] = await locationModule.reverseGeocodeAsync(position.coords);

      onChange({
        text: toLocationLabel(place),
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        source: 'current',
      });
      setShowSuggestions(false);
      setSuggestions([]);
    } catch (error) {
      Alert.alert(
        'Unable to use current location',
        error instanceof Error ? error.message : 'Please try again.'
      );
    } finally {
      setIsUsingCurrentLocation(false);
    }
  };

  const hasSuggestions = suggestions.length > 0;

  return (
    <View style={styles.wrapper}>
      <FormInput
        autoCapitalize="words"
        autoCorrect={false}
        icon={icon}
        iconAccessibilityLabel={iconAccessibilityLabel}
        label={label}
        onIconPress={onIconPress}
        onBlur={() => {
          setTimeout(() => {
            setShowSuggestions(false);
            setIsFocused(false);
          }, 140);
        }}
        onChangeText={handleChangeText}
        onFocus={() => {
          setIsFocused(true);
          setShowSuggestions(true);
        }}
        placeholder={placeholder}
        value={value.text}
        {...inputProps}
      />

      <View style={styles.actionsRow}>
        {allowCurrentLocation ? (
          <Pressable
            disabled={isLocationModuleAvailable === false || isUsingCurrentLocation}
            onPress={() => void handleUseCurrentLocation()}
            style={({ pressed }) => [
              styles.locationButton,
              (pressed || isLocationModuleAvailable === false) && styles.locationButtonPressed,
              isLocationModuleAvailable === false && styles.locationButtonDisabled,
            ]}>
            {isUsingCurrentLocation ? (
              <ActivityIndicator color={palette.primaryDark} size="small" />
            ) : isLocationModuleAvailable === false ? (
              <Ionicons color={palette.textMuted} name="locate-outline" size={16} />
            ) : (
              <Ionicons color={palette.primaryDark} name="locate-outline" size={16} />
            )}
            <Text style={[styles.locationButtonText, isLocationModuleAvailable === false && styles.locationButtonTextDisabled]}>
              {isLocationModuleAvailable === false ? 'Current location unavailable' : 'Use current location'}
            </Text>
          </Pressable>
        ) : null}
        {helperText ? <Text style={styles.helper}>{helperText}</Text> : null}
      </View>

      {suggestionsVisible ? (
        <View style={styles.suggestionsCard}>
          {isLoadingSuggestions ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={palette.primary} size="small" />
              <Text style={styles.loadingText}>Finding places in Pakistan...</Text>
            </View>
          ) : null}

          {hasSuggestions ? (
            suggestions.map((suggestion) => (
              <Pressable
                key={suggestion.id}
                onPress={() => void handleSelectSuggestion(suggestion)}
                style={({ pressed }) => [styles.suggestionRow, pressed && styles.suggestionRowPressed]}>
                <View style={styles.suggestionIcon}>
                  <Ionicons color={palette.primaryDark} name="location-outline" size={18} />
                </View>
                <View style={styles.suggestionText}>
                  <Text numberOfLines={1} style={styles.suggestionTitle}>
                    {suggestion.title}
                  </Text>
                  {suggestion.subtitle ? (
                    <Text numberOfLines={1} style={styles.suggestionSubtitle}>
                      {suggestion.subtitle}
                    </Text>
                  ) : (
                    <Text numberOfLines={1} style={styles.suggestionSubtitle}>
                      {suggestion.description}
                    </Text>
                  )}
                </View>
                {isResolvingSelection ? <ActivityIndicator color={palette.primary} size="small" /> : null}
              </Pressable>
            ))
          ) : !isLoadingSuggestions ? (
            <Text style={styles.emptyText}>Try a city, landmark, road, or famous place.</Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.sm,
    position: 'relative',
  },
  actionsRow: {
    gap: spacing.xs,
  },
  locationButton: {
    alignSelf: 'flex-start',
    alignItems: 'center',
    backgroundColor: palette.primarySoft,
    borderRadius: radius.pill,
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  locationButtonPressed: {
    opacity: 0.84,
  },
  locationButtonDisabled: {
    opacity: 0.7,
  },
  locationButtonText: {
    color: palette.primaryDark,
    fontSize: typography.caption,
    fontWeight: '700',
  },
  locationButtonTextDisabled: {
    color: palette.textMuted,
  },
  helper: {
    color: palette.textMuted,
    fontSize: typography.caption,
  },
  suggestionsCard: {
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: spacing.xs,
    maxHeight: 260,
    padding: spacing.sm,
  },
  loadingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  loadingText: {
    color: palette.textMuted,
    fontSize: typography.caption,
  },
  suggestionRow: {
    alignItems: 'center',
    borderRadius: radius.md,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  suggestionRowPressed: {
    backgroundColor: palette.surfaceAlt,
  },
  suggestionIcon: {
    alignItems: 'center',
    backgroundColor: palette.primarySoft,
    borderRadius: radius.pill,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  suggestionText: {
    flex: 1,
    gap: 2,
  },
  suggestionTitle: {
    color: palette.text,
    fontSize: typography.body,
    fontWeight: '700',
  },
  suggestionSubtitle: {
    color: palette.textMuted,
    fontSize: typography.caption,
  },
  emptyText: {
    color: palette.textMuted,
    fontSize: typography.caption,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
});
