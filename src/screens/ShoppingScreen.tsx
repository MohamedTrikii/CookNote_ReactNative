import React from 'react';
import { AppLayout, ProfileButton, Text } from '../components';
import type { AppTabsScreenProps } from '../navigation/types';

/** Placeholder: the shopping list comes with F8 (#55). */
export function ShoppingScreen({
  navigation,
}: AppTabsScreenProps<'Shopping'>): React.JSX.Element {
  return (
    <AppLayout
      header={{
        title: 'Courses',
        rightAction: (
          <ProfileButton onPress={() => navigation.navigate('Profile')} />
        ),
      }}
      padded
    >
      <Text color="textSecondary">Liste de courses à venir.</Text>
    </AppLayout>
  );
}
