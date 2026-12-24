import React from 'react';
import { Alert, Image, StyleSheet, View } from 'react-native';
import { AppLayout, Button, RatingStars, Text } from '../components';
import { useTheme } from '../hooks/useTheme';
import type { JournalStackScreenProps } from '../navigation/types';
import { useJournalActions, useJournalEntry } from '../store/useJournalStore';
import { formatDate } from '../utils/journalValidation';

/** Detail of one journal entry (F9). */
export function JournalDetailScreen({
  route,
  navigation,
}: JournalStackScreenProps<'JournalDetail'>): React.JSX.Element {
  const { entryId } = route.params;
  const { theme } = useTheme();
  const entry = useJournalEntry(entryId);
  const { deleteEntry } = useJournalActions();

  const header = {
    title: "Détail de l'entrée",
    showBack: true,
    onBack: () => navigation.goBack(),
  };

  if (!entry) {
    return (
      <AppLayout header={header} padded>
        <Text color="textSecondary" align="center">
          Cette entrée n'existe pas ou a été supprimée.
        </Text>
        <Button
          title="Retour au carnet"
          variant="outline"
          onPress={() => navigation.popToTop()}
        />
      </AppLayout>
    );
  }

  const confirmDelete = () =>
    Alert.alert('Supprimer cette entrée ?', entry.recipeTitle, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          navigation.goBack();
          deleteEntry(entry.id);
        },
      },
    ]);

  return (
    <AppLayout
      header={header}
      scrollable
      padded
      contentStyle={{ gap: theme.spacing.md, paddingBottom: theme.spacing.xl }}
    >
      <Image
        source={{ uri: entry.photoUri }}
        style={[
          styles.photo,
          {
            borderRadius: theme.borderRadius.lg,
            backgroundColor: theme.colors.surfaceElevated,
          },
        ]}
        resizeMode="cover"
      />
      <View style={{ gap: theme.spacing.xs }}>
        <Text variant="h2">{entry.recipeTitle}</Text>
        <Text color="textSecondary">Réalisée le {formatDate(entry.date)}</Text>
        <RatingStars rating={entry.rating} size="md" />
      </View>
      <View style={{ gap: theme.spacing.xs }}>
        <Text variant="label">Commentaire</Text>
        <Text color={entry.comment ? 'text' : 'textMuted'}>
          {entry.comment || 'Pas de commentaire.'}
        </Text>
      </View>
      <Button
        title="Voir la recette"
        variant="outline"
        fullWidth
        onPress={() =>
          navigation.navigate('Discover', {
            screen: 'RecipeDetail',
            params: { recipeId: entry.recipeId },
            initial: false,
          })
        }
      />
      <Button
        title="Supprimer l'entrée"
        variant="danger"
        fullWidth
        onPress={confirmDelete}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  photo: {
    width: '100%',
    height: 220,
  },
});
