import React from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import { AppLayout, Button, Text } from '../components';
import { useTheme } from '../hooks/useTheme';
import type { RootStackScreenProps } from '../navigation/types';
import { useAuthStore, useCurrentUser } from '../store/useAuthStore';
import { useSettingsStore } from '../store/useSettingsStore';

/** Name, error simulation (C6) and logout: theme and statistics come with F10 (#57). */
export function ProfileScreen({
  navigation,
}: RootStackScreenProps<'Profile'>): React.JSX.Element {
  const { theme } = useTheme();
  const user = useCurrentUser();
  const logout = useAuthStore(state => state.logout);
  const simulateErrors = useSettingsStore(state => state.simulateErrors);
  const setSimulateErrors = useSettingsStore(state => state.setSimulateErrors);

  return (
    <AppLayout
      header={{
        title: 'Profil',
        showBack: true,
        onBack: () => navigation.goBack(),
      }}
      edges={['top', 'bottom', 'left', 'right']}
      padded
      contentStyle={{ gap: theme.spacing.md }}
    >
      <Text color="textSecondary">Connecté : {user?.name}</Text>

      <View
        style={[
          styles.row,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.borderRadius.md,
            padding: theme.spacing.md,
            gap: theme.spacing.md,
          },
        ]}
      >
        <View style={styles.label}>
          <Text variant="label">Simuler des erreurs</Text>
          <Text variant="caption" color="textSecondary">
            Réglage de développement : 1 requête sur 3 échoue, pour voir les
            erreurs et le bouton Réessayer.
          </Text>
        </View>
        <Switch
          value={simulateErrors}
          onValueChange={setSimulateErrors}
          accessibilityLabel="Simuler des erreurs"
          trackColor={{
            false: theme.colors.border,
            true: theme.colors.primaryLight,
          }}
          thumbColor={
            simulateErrors ? theme.colors.primary : theme.colors.surfaceElevated
          }
        />
      </View>

      <Button title="Se déconnecter" variant="danger" onPress={logout} />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  label: {
    flex: 1,
  },
});
