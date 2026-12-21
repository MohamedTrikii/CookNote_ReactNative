import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ProfileScreen } from '../screens/ProfileScreen';
import { ScanScreen } from '../screens/ScanScreen';
import { useIsAuthenticated } from '../store/useAuthStore';
import { AppTabs } from './AppTabs';
import { AuthStack } from './AuthStack';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Declares only the area that matches the session. Login and logout change the
 * store, and React Navigation then switches area without any `navigate` call.
 */
export function RootNavigator(): React.JSX.Element {
  const isAuthenticated = useIsAuthenticated();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <>
          <Stack.Screen name="App" component={AppTabs} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen
            name="Scan"
            component={ScanScreen}
            options={{ presentation: 'modal' }}
          />
        </>
      ) : (
        <Stack.Screen name="Auth" component={AuthStack} />
      )}
    </Stack.Navigator>
  );
}
