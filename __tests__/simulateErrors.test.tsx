import React from 'react';
import { Switch } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '../src/context/ThemeContext';
import type { RootStackScreenProps } from '../src/navigation/types';
import {
  configureRecipeRepository,
  createOneInThreeFailure,
  recipeRepository,
  SimulatedRequestError,
} from '../src/repositories';
import { ProfileScreen } from '../src/screens/ProfileScreen';
import { useAuthStore } from '../src/store/useAuthStore';
import { useRecipesStore } from '../src/store/useRecipesStore';
import { useSettingsStore } from '../src/store/useSettingsStore';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

/** Runs `count` requests and tells which ones failed. */
async function runRequests(count: number): Promise<boolean[]> {
  const failed: boolean[] = [];
  for (let i = 0; i < count; i += 1) {
    try {
      await recipeRepository.getRandom();
      failed.push(false);
    } catch (error) {
      expect(error).toBeInstanceOf(SimulatedRequestError);
      failed.push(true);
    }
  }
  return failed;
}

describe('Simuler des erreurs (C6)', () => {
  beforeEach(() => {
    configureRecipeRepository({ delayMs: 0, beforeRequest: undefined });
    useSettingsStore.setState({ simulateErrors: false });
  });

  afterEach(() => {
    useSettingsStore.getState().setSimulateErrors(false);
  });

  it('fails exactly 1 request out of 3', () => {
    const beforeRequest = createOneInThreeFailure();
    const results = [1, 2, 3, 4, 5, 6].map(() => {
      try {
        beforeRequest();
        return 'ok';
      } catch {
        return 'erreur';
      }
    });
    expect(results).toEqual(['ok', 'ok', 'erreur', 'ok', 'ok', 'erreur']);
  });

  it('turns the repository failures on and off from the store', async () => {
    useSettingsStore.getState().setSimulateErrors(true);
    expect(useSettingsStore.getState().simulateErrors).toBe(true);
    expect(await runRequests(6)).toEqual([
      false,
      false,
      true,
      false,
      false,
      true,
    ]);

    useSettingsStore.getState().setSimulateErrors(false);
    expect(await runRequests(3)).toEqual([false, false, false]);
  });

  it('shows the error then succeeds with retry, like the Discover screen', async () => {
    useRecipesStore.setState({
      catalogRecipes: [],
      loading: false,
      error: null,
    });
    useSettingsStore.getState().setSimulateErrors(true);
    // Requests 1 and 2 pass, so the 3rd one (the catalog) fails
    await runRequests(2);

    await useRecipesStore.getState().fetchCatalog();
    expect(useRecipesStore.getState().error).toContain('Erreur simulée');

    await useRecipesStore.getState().retry();
    expect(useRecipesStore.getState().error).toBeNull();
    expect(useRecipesStore.getState().catalogRecipes.length).toBeGreaterThan(0);
  });

  it('has a switch in the profile screen', async () => {
    useAuthStore.setState({
      user: {
        id: 'user-1',
        name: 'Sami',
        email: 'sami@example.com',
        createdAt: '2026-12-20T00:00:00.000Z',
      },
    });
    const props = {
      navigation: { goBack: jest.fn() },
      route: { key: 'Profile', name: 'Profile' },
    } as unknown as RootStackScreenProps<'Profile'>;
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = ReactTestRenderer.create(
        <SafeAreaProvider>
          <ThemeProvider>
            <ProfileScreen {...props} />
          </ThemeProvider>
        </SafeAreaProvider>,
      );
    });

    const findSwitch = () =>
      renderer.root
        .findAllByType(Switch)
        .find(s => s.props.accessibilityLabel === 'Simuler des erreurs');
    const toggle = findSwitch();
    if (!toggle) {
      throw new Error('switch not found');
    }
    expect(toggle.props.value).toBe(false);
    await act(async () => toggle.props.onValueChange(true));
    expect(useSettingsStore.getState().simulateErrors).toBe(true);
    expect(findSwitch()?.props.value).toBe(true);

    await act(async () => renderer.unmount());
  });
});
