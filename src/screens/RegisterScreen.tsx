import React from 'react';
import { AppLayout, Text } from '../components';
import type { AuthStackScreenProps } from '../navigation/types';

/** Placeholder: the registration form comes with F1 (#48). */
export function RegisterScreen({
  navigation,
}: AuthStackScreenProps<'Register'>): React.JSX.Element {
  return (
    <AppLayout
      header={{
        title: 'Inscription',
        showBack: true,
        onBack: () => navigation.goBack(),
      }}
      edges={['top', 'bottom', 'left', 'right']}
      padded
    >
      <Text color="textSecondary">Formulaire à venir.</Text>
    </AppLayout>
  );
}
