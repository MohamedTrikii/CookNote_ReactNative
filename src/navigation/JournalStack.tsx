import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { JournalDetailScreen } from '../screens/JournalDetailScreen';
import { JournalFormScreen } from '../screens/JournalFormScreen';
import { JournalScreen } from '../screens/JournalScreen';
import type { JournalStackParamList } from './types';

const Stack = createNativeStackNavigator<JournalStackParamList>();

/** Journal tab: Journal -> New entry -> Entry detail. */
export function JournalStack(): React.JSX.Element {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="JournalList" component={JournalScreen} />
      <Stack.Screen name="JournalForm" component={JournalFormScreen} />
      <Stack.Screen name="JournalDetail" component={JournalDetailScreen} />
    </Stack.Navigator>
  );
}
