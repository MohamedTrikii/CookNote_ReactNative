import React from 'react';
import { AppLayout, Text } from '../components';
import type { JournalStackScreenProps } from '../navigation/types';

/** Placeholder: the entry detail comes with F9 (#56). */
export function JournalDetailScreen({
  route,
  navigation,
}: JournalStackScreenProps<'JournalDetail'>): React.JSX.Element {
  return (
    <AppLayout
      header={{
        title: "Détail de l'entrée",
        showBack: true,
        onBack: () => navigation.goBack(),
      }}
      padded
    >
      <Text color="textSecondary">Entrée : {route.params.entryId}</Text>
    </AppLayout>
  );
}
