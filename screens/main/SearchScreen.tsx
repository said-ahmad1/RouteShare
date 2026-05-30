import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
} from 'react-native';

import { ActionButton } from '../../components/ActionButton';
import { DateTimeField } from '../../components/DateTimeField';
import { EmptyState } from '../../components/EmptyState';
import { FormInput } from '../../components/FormInput';
import { RideCard } from '../../components/RideCard';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import { palette, spacing } from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import type { RidePost } from '../../types';
import type { RootStackParamList } from '../../navigation/types';
import type { NavigationProp } from '@react-navigation/native';

export const SearchScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { searchRides } = useApp();
  const [fromLocation, setFromLocation] = useState('');
  const [toLocation, setToLocation] = useState('');
  const [date, setDate] = useState<Date | null>(null);
  const [results, setResults] = useState<RidePost[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async () => {
    setIsSearching(true);

    try {
      const nextResults = await searchRides({
        fromLocation,
        toLocation,
        date,
      });
      setResults(nextResults);
      setHasSearched(true);
    } finally {
      setIsSearching(false);
    }
  };

  const clearFilters = () => {
    setFromLocation('');
    setToLocation('');
    setDate(null);
    setResults([]);
    setHasSearched(false);
  };

  const openChat = (ride: RidePost) => {
    navigation.navigate('Chat', {
      participantId: ride.author.id,
      participantName: ride.author.fullName,
      participantPhotoUri: ride.author.photoUri,
    });
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <FlatList
          contentContainerStyle={styles.listContent}
          data={results}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            hasSearched && !isSearching ? (
              <EmptyState
                description="Try broadening the cities or removing the date filter to see more options."
                icon="search-outline"
                title="No rides found"
              />
            ) : null
          }
          ListHeaderComponent={
            <View style={styles.headerBlock}>
              <ScreenHeader
                subtitle="Search by city and date, then open a chat as soon as something looks right."
                title="Search rides"
              />
              <View style={styles.form}>
                <FormInput
                  icon="location-outline"
                  label="From"
                  onChangeText={setFromLocation}
                  placeholder="Departure city"
                  value={fromLocation}
                />
                <FormInput
                  icon="flag-outline"
                  label="To"
                  onChangeText={setToLocation}
                  placeholder="Destination city"
                  value={toLocation}
                />
                <DateTimeField
                  label="Date"
                  mode="date"
                  onChange={setDate}
                  placeholder="Optional date filter"
                  value={date}
                />
                <ActionButton
                  icon="search-outline"
                  loading={isSearching}
                  onPress={handleSearch}
                  title="Search rides"
                />
                <ActionButton icon="refresh-outline" onPress={clearFilters} title="Clear filters" variant="ghost" />
              </View>
              {isSearching ? <ActivityIndicator color={palette.primary} style={styles.loader} /> : null}
            </View>
          }
          renderItem={({ item }) => <RideCard onMessagePress={() => openChat(item)} ride={item} />}
          showsVerticalScrollIndicator={false}
        />
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 140,
    paddingTop: spacing.md,
  },
  headerBlock: {
    marginBottom: spacing.xl,
  },
  form: {
    gap: spacing.lg,
  },
  loader: {
    marginTop: spacing.lg,
  },
});
