import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import {
  createNavigationContainerRef,
  NavigationContainer,
} from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Button } from '../src/components';
import { ThemeProvider } from '../src/context/ThemeContext';
import { RootNavigator } from '../src/navigation/RootNavigator';
import type { RootStackParamList } from '../src/navigation/types';
import { configureRecipeRepository } from '../src/repositories';
import { useAuthStore } from '../src/store/useAuthStore';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

const navigationRef = createNavigationContainerRef<RootStackParamList>();
let renderer: ReactTestRenderer.ReactTestRenderer;

async function press(title: string) {
  const button = renderer.root
    .findAllByType(Button)
    .filter(item => item.props.title === title)
    .pop();
  await act(async () => {
    button?.props.onPress();
  });
}

describe('Scan modal (E4)', () => {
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

  it('opens the scan screen as a modal from a new journal entry', async () => {
    await act(async () => {
      navigationRef.navigate('App', {
        screen: 'Journal',
        params: { screen: 'JournalForm' },
      });
    });
    await press('Scanner un QR code');

    const route = navigationRef.getCurrentRoute();
    expect(route?.name).toBe('Scan');
    expect(navigationRef.getCurrentOptions()).toMatchObject({
      presentation: 'modal',
    });

    await press('Fermer');
    expect(navigationRef.getCurrentRoute()?.name).toBe('JournalForm');
  });

  it('does not declare the scan screen without a session', async () => {
    await act(async () => {
      useAuthStore.setState({ user: null });
    });
    expect(navigationRef.getRootState()?.routeNames).not.toContain('Scan');
  });
});
