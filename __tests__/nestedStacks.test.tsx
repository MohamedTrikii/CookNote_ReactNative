import React from 'react';
import ReactTestRenderer, {
  act,
  type ReactTestInstance,
} from 'react-test-renderer';
import {
  createNavigationContainerRef,
  NavigationContainer,
} from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  Button,
  Input,
  JournalEntryCard,
  ProfileButton,
  RecipeCard,
} from '../src/components';
import { ThemeProvider } from '../src/context/ThemeContext';
import { RootNavigator } from '../src/navigation/RootNavigator';
import type { RootStackParamList } from '../src/navigation/types';
import { configureRecipeRepository } from '../src/repositories';
import { CategoryScreen } from '../src/screens/CategoryScreen';
import { DiscoverScreen } from '../src/screens/DiscoverScreen';
import { useAuthStore } from '../src/store/useAuthStore';
import { useJournalStore } from '../src/store/useJournalStore';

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

const navigationRef = createNavigationContainerRef<RootStackParamList>();
let renderer: ReactTestRenderer.ReactTestRenderer;

const currentRoute = () => navigationRef.getCurrentRoute();

async function run(action: () => void) {
  await act(async () => {
    action();
  });
}

async function press(title: string) {
  const button = renderer.root
    .findAllByType(Button)
    .find(item => item.props.title === title);
  if (!button) {
    throw new Error(`Button not found: ${title}`);
  }
  await run(() => button.props.onPress());
}

const goBack = () => run(() => navigationRef.goBack());

describe('Nested stacks (E3)', () => {
  beforeEach(async () => {
    configureRecipeRepository({ delayMs: 0 });
    useAuthStore.setState({ user });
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

  it('goes Discover -> Category -> Detail and back', async () => {
    // Recipe cards also show a "Dessert" badge: keep the category chip only
    const insideCard = (node: ReactTestInstance | null): boolean =>
      node !== null && (node.type === RecipeCard || insideCard(node.parent));
    const chip = renderer.root
      .findByType(DiscoverScreen)
      .findAll(
        node =>
          typeof node.props.onPress === 'function' &&
          !insideCard(node) &&
          node.findAll(child => child.props.label === 'Dessert').length > 0,
      )
      .pop();
    await run(() => chip?.props.onPress());
    await press('Ouvrir la catégorie Dessert');
    expect(currentRoute()).toMatchObject({
      name: 'Category',
      params: { category: 'Dessert' },
    });

    const cards = renderer.root
      .findByType(CategoryScreen)
      .findAllByType(RecipeCard);
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.every(card => card.props.recipe.category === 'Dessert')).toBe(
      true,
    );

    const recipe = cards[0]?.props.recipe;
    await run(() => cards[0]?.props.onPress(recipe));
    expect(currentRoute()).toMatchObject({
      name: 'RecipeDetail',
      params: { recipeId: recipe.id },
    });

    await goBack();
    expect(currentRoute()?.name).toBe('Category');
    await goBack();
    expect(currentRoute()?.name).toBe('DiscoverHome');
  });

  it('goes My recipes -> Form -> Detail, then back to the list', async () => {
    await run(() =>
      navigationRef.navigate('App', {
        screen: 'MyRecipes',
        params: { screen: 'MyRecipesList' },
      }),
    );
    await press('Nouvelle recette');
    expect(currentRoute()?.name).toBe('RecipeForm');

    const fillInput = async (
      matcher: (props: Record<string, unknown>) => boolean,
      value: string,
    ) => {
      const input = renderer.root
        .findAllByType(Input)
        .find(item => matcher(item.props));
      if (!input) {
        throw new Error(`Input not found for value: ${value}`);
      }
      await run(() => input.props.onChangeText(value));
    };

    await fillInput(p => p.label === 'Titre', 'Crêpes Maison');
    await fillInput(
      p => p.label === 'Description',
      'De délicieuses crêpes légères et dorées.',
    );
    await fillInput(p => p.placeholder === 'Nom (ex : Farine)', 'Farine');
    await fillInput(p => p.placeholder === 'Quantité', '250');
    await fillInput(
      p => p.placeholder === "Décrivez l'étape 1...",
      'Mélanger et cuire.',
    );

    await press('Créer la recette');
    expect(currentRoute()?.name).toBe('RecipeDetail');
    await goBack();
    expect(currentRoute()?.name).toBe('MyRecipesList');
  });

  it('goes Journal -> New entry -> Detail, then back to the journal', async () => {
    await run(() =>
      navigationRef.navigate('App', {
        screen: 'Journal',
        params: { screen: 'JournalList' },
      }),
    );
    await press('Nouvelle entrée');
    expect(currentRoute()?.name).toBe('JournalForm');
    await goBack();

    await run(() => {
      useJournalStore.getState().addEntry(user.id, {
        recipeId: 'recipe-1',
        recipeTitle: 'Crêpes',
        photoUri: 'file:///crepes.jpg',
        date: '2026-12-20T12:00:00.000Z',
        rating: 4,
        comment: '',
      });
    });
    const card = renderer.root.findByType(JournalEntryCard);
    await run(() => card.props.onPress(card.props.entry));
    expect(currentRoute()?.name).toBe('JournalDetail');
    await goBack();
    expect(currentRoute()?.name).toBe('JournalList');
    await run(() => useJournalStore.setState({ byUser: {} }));
  });

  it.each(['Discover', 'MyRecipes', 'Shopping', 'Journal'] as const)(
    'opens the profile from the %s header',
    async tab => {
      await run(() =>
        navigationRef.navigate('App', {
          screen: tab,
        } as RootStackParamList['App']),
      );
      const origin = currentRoute()?.name;
      const buttons = renderer.root.findAllByType(ProfileButton);
      // Tabs are mounted on first visit, so the last one is the current tab
      await run(() => buttons[buttons.length - 1]?.props.onPress());
      expect(currentRoute()?.name).toBe('Profile');
      await goBack();
      expect(currentRoute()?.name).toBe(origin);
    },
  );
});
