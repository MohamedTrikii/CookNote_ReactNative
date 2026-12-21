import React from 'react';
import { AppLayout, Button, Text } from '../components';
import type { RootStackScreenProps } from '../navigation/types';

/** Placeholder: the camera and the QR reading come with G6 (#64). */
export function ScanScreen({
  navigation,
}: RootStackScreenProps<'Scan'>): React.JSX.Element {
  return (
    <AppLayout
      header={{ title: 'Scanner un QR code' }}
      edges={['top', 'bottom', 'left', 'right']}
      padded
    >
      <Text color="textSecondary">La caméra arrive avec le scan QR.</Text>
      <Button
        title="Fermer"
        variant="outline"
        onPress={() => navigation.goBack()}
      />
    </AppLayout>
  );
}
