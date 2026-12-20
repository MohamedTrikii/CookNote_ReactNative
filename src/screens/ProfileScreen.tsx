import React from 'react';
import { AppLayout, Button, Text } from '../components';
import type { RootStackScreenProps } from '../navigation/types';
import { useAuthStore, useCurrentUser } from '../store/useAuthStore';

/** Name and logout only: theme, statistics and settings come with F10 (#57). */
export function ProfileScreen({
  navigation,
}: RootStackScreenProps<'Profile'>): React.JSX.Element {
  const user = useCurrentUser();
  const logout = useAuthStore(state => state.logout);

  return (
    <AppLayout
      header={{
        title: 'Profil',
        showBack: true,
        onBack: () => navigation.goBack(),
      }}
      edges={['top', 'bottom', 'left', 'right']}
      padded
    >
      <Text color="textSecondary">Connecté : {user?.name}</Text>
      <Button title="Se déconnecter" variant="danger" onPress={logout} />
    </AppLayout>
  );
}
