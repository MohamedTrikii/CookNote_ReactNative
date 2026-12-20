import React from 'react';
import { AppLayout, Button, Text } from '../components';
import type { AppTabsParamList, AppTabsScreenProps } from '../navigation/types';
import { useAuthStore, useCurrentUser } from '../store/useAuthStore';

const TITLES: Record<keyof AppTabsParamList, string> = {
  Discover: 'Découvrir',
  MyRecipes: 'Mes recettes',
  Shopping: 'Courses',
  Journal: 'Carnet',
};

/** Placeholder for each tab until its real screen is connected. */
export function TabPlaceholderScreen({
  route,
}: AppTabsScreenProps<keyof AppTabsParamList>): React.JSX.Element {
  const user = useCurrentUser();
  const logout = useAuthStore(state => state.logout);

  return (
    <AppLayout header={{ title: TITLES[route.name] }} padded>
      <Text color="textSecondary">Connecté : {user?.name}</Text>
      {/* Moves to the Profile screen with F10 (#57) */}
      <Button title="Se déconnecter" variant="danger" onPress={logout} />
    </AppLayout>
  );
}
