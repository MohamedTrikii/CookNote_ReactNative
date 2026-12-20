import React from 'react';
import { AppLayout, Button, ProfileButton } from '../components';
import type { JournalStackScreenProps } from '../navigation/types';

/** Placeholder: the list of entries comes with F9 (#56). */
export function JournalScreen({
  navigation,
}: JournalStackScreenProps<'JournalList'>): React.JSX.Element {
  return (
    <AppLayout
      header={{
        title: 'Carnet',
        rightAction: (
          <ProfileButton onPress={() => navigation.navigate('Profile')} />
        ),
      }}
      padded
    >
      <Button
        title="Nouvelle entrée"
        onPress={() => navigation.navigate('JournalForm')}
      />
    </AppLayout>
  );
}
