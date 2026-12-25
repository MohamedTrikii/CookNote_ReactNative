import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppLayout,
  Button,
  SettingSwitchRow,
  StatTile,
  Text,
} from '../components';
import { useProfileStats } from '../hooks/useProfileStats';
import { useTheme } from '../hooks/useTheme';
import type { RootStackScreenProps } from '../navigation/types';
import { useAuthStore, useCurrentUser } from '../store/useAuthStore';
import { useSettingsStore } from '../store/useSettingsStore';

/** Name, theme, statistics, error simulation (C6) and logout. */
export function ProfileScreen({
  navigation,
}: RootStackScreenProps<'Profile'>): React.JSX.Element {
  const { theme, isDark, setThemeMode } = useTheme();
  const user = useCurrentUser();
  const logout = useAuthStore(state => state.logout);
  const simulateErrors = useSettingsStore(state => state.simulateErrors);
  const setSimulateErrors = useSettingsStore(state => state.setSimulateErrors);
  const stats = useProfileStats();

  const average =
    stats.averageRating === null
      ? '–'
      : `${stats.averageRating.toFixed(1)} / 5`;

  return (
    <AppLayout
      header={{
        title: 'Profil',
        showBack: true,
        onBack: () => navigation.goBack(),
      }}
      edges={['top', 'bottom', 'left', 'right']}
      scrollable
      padded
      contentStyle={{ gap: theme.spacing.md }}
    >
      <View>
        <Text variant="h2">{user?.name}</Text>
        <Text color="textSecondary">{user?.email}</Text>
      </View>

      <Text variant="h3">Statistiques</Text>
      <View style={[styles.grid, { gap: theme.spacing.sm }]}>
        <StatTile label="Favoris" value={String(stats.favorites)} />
        <StatTile
          label="Recettes créées"
          value={String(stats.createdRecipes)}
        />
        <StatTile label="Plats réalisés" value={String(stats.dishesCooked)} />
        <StatTile label="Note moyenne" value={average} />
      </View>

      <Text variant="h3">Réglages</Text>
      <SettingSwitchRow
        label="Thème sombre"
        description="Le choix est gardé au prochain lancement."
        value={isDark}
        onValueChange={enabled => setThemeMode(enabled ? 'dark' : 'light')}
      />
      <SettingSwitchRow
        label="Simuler des erreurs"
        description="Réglage de développement : 1 requête sur 3 échoue, pour voir les erreurs et le bouton Réessayer."
        value={simulateErrors}
        onValueChange={setSimulateErrors}
      />

      <Button title="Se déconnecter" variant="danger" onPress={logout} />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
