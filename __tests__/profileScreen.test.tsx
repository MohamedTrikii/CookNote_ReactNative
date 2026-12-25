import React from 'react';
import { Switch } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatTile } from '../src/components';
import { ThemeProvider } from '../src/context/ThemeContext';
import type { RootStackScreenProps } from '../src/navigation/types';
import { ProfileScreen } from '../src/screens/ProfileScreen';
import { useAuthStore } from '../src/store/useAuthStore';
import { useFavoritesStore } from '../src/store/useFavoritesStore';
import { useJournalStore } from '../src/store/useJournalStore';
import { useRecipesStore } from '../src/store/useRecipesStore';
import type { JournalEntry, Recipe } from '../src/types';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

const user = {
  id: 'user-1',
  name: 'Sami',
  email: 'sami@example.com',
  createdAt: '2026-12-20T00:00:00.000Z',
};

const makeRecipe = (id: string, createdBy: string): Recipe => ({
  id,
  title: `Recette ${id}`,
  description: 'Maison.',
  category: 'Dessert',
  difficulty: 'easy',
  prepTime: 10,
  cookTime: 20,
  servings: 4,
  ingredients: [{ name: 'Sucre', quantity: 100, unit: 'g' }],
  steps: ['Mélanger.'],
  imageUri: 'https://example.com/r.jpg',
  createdBy,
});

const makeEntry = (id: string, rating: number): JournalEntry => ({
  id,
  recipeId: 'r1',
  recipeTitle: 'Recette r1',
  photoUri: 'file:///photo.jpg',
  date: '2026-12-24T00:00:00.000Z',
  rating,
  comment: '',
  createdAt: '2026-12-24T00:00:00.000Z',
});

async function renderProfile() {
  const props = {
    navigation: { goBack: jest.fn() },
    route: { key: 'Profile', name: 'Profile' },
  } as unknown as RootStackScreenProps<'Profile'>;
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    renderer = ReactTestRenderer.create(
      <SafeAreaProvider>
        <ThemeProvider initialMode="light">
          <ProfileScreen {...props} />
        </ThemeProvider>
      </SafeAreaProvider>,
    );
  });
  return renderer;
}

const statValue = (
  renderer: ReactTestRenderer.ReactTestRenderer,
  label: string,
): string | undefined =>
  renderer.root.findAllByType(StatTile).find(tile => tile.props.label === label)
    ?.props.value;

const findSwitch = (
  renderer: ReactTestRenderer.ReactTestRenderer,
  label: string,
) =>
  renderer.root
    .findAllByType(Switch)
    .find(item => item.props.accessibilityLabel === label);

describe('ProfileScreen (F10)', () => {
  beforeEach(() => {
    useAuthStore.setState({ user });
    useFavoritesStore.setState({ byUser: {} });
    useJournalStore.setState({ byUser: {} });
    useRecipesStore.setState({ customRecipes: [] });
  });

  it('shows the name and email of the connected user', async () => {
    const renderer = await renderProfile();
    const texts = renderer.root
      .findAllByProps({ variant: 'h2' })
      .map(node => node.props.children);
    expect(texts).toContain('Sami');
    expect(JSON.stringify(renderer.toJSON())).toContain('sami@example.com');
    await act(async () => renderer.unmount());
  });

  it('computes the statistics of the connected user only', async () => {
    useFavoritesStore.setState({
      byUser: { 'user-1': ['a', 'b', 'c'], 'user-2': ['d'] },
    });
    useRecipesStore.setState({
      customRecipes: [
        makeRecipe('m1', 'user-1'),
        makeRecipe('m2', 'user-1'),
        makeRecipe('o1', 'user-2'),
      ],
    });
    useJournalStore.setState({
      byUser: { 'user-1': [makeEntry('e1', 4), makeEntry('e2', 5)] },
    });

    const renderer = await renderProfile();
    expect(statValue(renderer, 'Favoris')).toBe('3');
    expect(statValue(renderer, 'Recettes créées')).toBe('2');
    expect(statValue(renderer, 'Plats réalisés')).toBe('2');
    expect(statValue(renderer, 'Note moyenne')).toBe('4.5 / 5');
    await act(async () => renderer.unmount());
  });

  it('shows a dash as average when the journal is empty', async () => {
    const renderer = await renderProfile();
    expect(statValue(renderer, 'Plats réalisés')).toBe('0');
    expect(statValue(renderer, 'Note moyenne')).toBe('–');
    await act(async () => renderer.unmount());
  });

  it('switches between light and dark theme', async () => {
    const renderer = await renderProfile();
    expect(findSwitch(renderer, 'Thème sombre')?.props.value).toBe(false);

    await act(async () =>
      findSwitch(renderer, 'Thème sombre')?.props.onValueChange(true),
    );
    expect(findSwitch(renderer, 'Thème sombre')?.props.value).toBe(true);

    await act(async () =>
      findSwitch(renderer, 'Thème sombre')?.props.onValueChange(false),
    );
    expect(findSwitch(renderer, 'Thème sombre')?.props.value).toBe(false);
    await act(async () => renderer.unmount());
  });

  it('logs out with the button', async () => {
    const renderer = await renderProfile();
    const logoutButton = renderer.root.findByProps({ title: 'Se déconnecter' });
    await act(async () => logoutButton.props.onPress());
    expect(useAuthStore.getState().user).toBeNull();
    await act(async () => renderer.unmount());
  });
});
