import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import {
  createNavigationContainerRef,
  NavigationContainer,
  useNavigation,
} from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '../src/context/ThemeContext';
import { RootNavigator } from '../src/navigation/RootNavigator';
import type {
  JournalStackScreenProps,
  RootStackParamList,
} from '../src/navigation/types';
import { configureRecipeRepository } from '../src/repositories';
import { useAuthStore } from '../src/store/useAuthStore';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

// These functions are never called: `npx tsc` checks them.
// A wrong screen name or a missing param must not compile.
export function checkScreenNavigation(
  navigation: JournalStackScreenProps<'JournalList'>['navigation'],
) {
  navigation.navigate('JournalDetail', { entryId: 'entry-1' });
  // @ts-expect-error entryId is required
  navigation.navigate('JournalDetail');
  // @ts-expect-error entryId is a string
  navigation.navigate('JournalDetail', { entryId: 42 });
  // @ts-expect-error this screen does not exist
  navigation.navigate('Settings');
  // Screens of the root stack are reachable too.
  navigation.navigate('Scan');
}

export function useCheckGlobalNavigation() {
  const navigation = useNavigation();
  navigation.navigate('Profile');
  // @ts-expect-error this screen does not exist
  navigation.navigate('Settings');
}

const navigationRef = createNavigationContainerRef<RootStackParamList>();
let renderer: ReactTestRenderer.ReactTestRenderer;

describe('Typed navigation (E5)', () => {
  beforeEach(async () => {
    configureRecipeRepository({ delayMs: 0 });
    useAuthStore.setState({
      user: {
        id: 'user-1',
        name: 'Sami',
        email: 'sami@example.com',
        createdAt: '2026-12-21T00:00:00.000Z',
      },
    });
    await act(async () => {
      renderer = ReactTestRenderer.create(
        <SafeAreaProvider>
          <ThemeProvider>
            <NavigationContainer ref={navigationRef}>
              <RootNavigator />
            </NavigationContainer>
          </ThemeProvider>
        </SafeAreaProvider>,
      );
    });
  });

  afterEach(async () => {
    await act(async () => renderer.unmount());
  });

  it('gives the typed params to the nested screen', async () => {
    await act(async () => {
      navigationRef.navigate('App', {
        screen: 'Journal',
        params: { screen: 'JournalDetail', params: { entryId: 'entry-1' } },
      });
    });

    const route = navigationRef.getCurrentRoute();
    expect(route?.name).toBe('JournalDetail');
    expect(route?.params).toEqual({ entryId: 'entry-1' });
  });
});
