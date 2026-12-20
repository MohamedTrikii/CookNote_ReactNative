import React from 'react';
import { AppLayout, Button } from '../components';
import type { AuthStackScreenProps } from '../navigation/types';

/** Placeholder: the login form comes with F2 (#49). */
export function LoginScreen({
  navigation,
}: AuthStackScreenProps<'Login'>): React.JSX.Element {
  return (
    <AppLayout
      header={{ title: 'Connexion' }}
      edges={['top', 'bottom', 'left', 'right']}
      padded
    >
      <Button
        title="Créer un compte"
        variant="outline"
        onPress={() => navigation.navigate('Register')}
      />
    </AppLayout>
  );
}
