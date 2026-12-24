import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import {
  AppLayout,
  Button,
  JournalEntryCard,
  ProfileButton,
  RatingStars,
  Text,
} from '../components';
import { useTheme } from '../hooks/useTheme';
import type { JournalStackScreenProps } from '../navigation/types';
import { useAverageRating, useJournalEntries } from '../store/useJournalStore';

function Separator(): React.JSX.Element {
  return <View style={styles.separator} />;
}

/** Journal (F9): the entries of the connected user, newest first. */
export function JournalScreen({
  navigation,
}: JournalStackScreenProps<'JournalList'>): React.JSX.Element {
  const { theme } = useTheme();
  const entries = useJournalEntries();
  const average = useAverageRating();

  return (
    <AppLayout
      header={{
        title: 'Carnet',
        rightAction: (
          <ProfileButton onPress={() => navigation.navigate('Profile')} />
        ),
      }}
    >
      <FlatList
        data={entries}
        keyExtractor={entry => entry.id}
        renderItem={({ item }) => (
          <JournalEntryCard
            entry={item}
            onPress={entry =>
              navigation.navigate('JournalDetail', { entryId: entry.id })
            }
          />
        )}
        ItemSeparatorComponent={Separator}
        ListHeaderComponent={
          <View style={{ gap: theme.spacing.sm, marginBottom: theme.spacing.md }}>
            <Button
              title="Nouvelle entrée"
              fullWidth
              onPress={() => navigation.navigate('JournalForm')}
            />
            {average !== null ? (
              <View style={styles.averageRow}>
                <Text variant="bodySmall" color="textSecondary">
                  {entries.length} plat{entries.length > 1 ? 's' : ''} · note
                  moyenne {average}
                </Text>
                <RatingStars rating={average} size="sm" />
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <Text color="textSecondary" align="center">
            Aucune entrée pour l'instant. Ajoutez votre premier plat réalisé.
          </Text>
        }
        contentContainerStyle={{ padding: theme.spacing.md }}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  separator: {
    height: 12,
  },
  averageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
