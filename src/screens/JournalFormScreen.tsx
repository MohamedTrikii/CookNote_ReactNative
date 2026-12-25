import React from 'react';
import { AppLayout, Button } from '../components';
import type { JournalStackScreenProps } from '../navigation/types';

/** Placeholder: the form comes with F9 (#56). */
export function JournalFormScreen({
  navigation,
}: JournalStackScreenProps<'JournalForm'>): React.JSX.Element {
  return (
    <AppLayout
      header={{
        title: 'Nouvelle entrée',
        showBack: true,
        onBack: () => navigation.goBack(),
      }}
      padded
    >
      <Button
        title="Scanner un QR code"
        variant="outline"
        onPress={() => navigation.navigate('Scan')}
      />
      <Button
        title="Voir l'entrée"
        // The detail replaces the form, so back returns to the journal
        onPress={() =>
          navigation.replace('JournalDetail', { entryId: 'example' })
        }
      />
    </AppLayout>
  );
}
