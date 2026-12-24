import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import {
  createNavigationContainerRef,
  NavigationContainer,
} from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Button, Input, JournalEntryCard, RatingStars } from '../src/components';
import { ThemeProvider } from '../src/context/ThemeContext';
import { RootNavigator } from '../src/navigation/RootNavigator';
import type { RootStackParamList } from '../src/navigation/types';
import { configureRecipeRepository } from '../src/repositories';
import { useAuthStore } from '../src/store/useAuthStore';
import { useJournalStore } from '../src/store/useJournalStore';
import { useRecipesStore } from '../src/store/useRecipesStore';
import {
  formatDate,
  parseDate,
  validateJournalDraft,
} from '../src/utils/journalValidation';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

// The gallery gives a photo already copied in the documents folder
jest.mock('../src/hooks/usePhotoPicker', () => ({
  usePhotoPicker: () => ({
    pickFromGallery: async () => 'file:///documents/plat.jpg',
    openCamera: async () => {},
    closeCamera: () => {},
    handleCameraCapture: async () => null,
    openSettings: async () => {},
    isCameraOpen: false,
    permissionDenied: false,
    loading: false,
    error: null,
    clearError: () => {},
  }),
}));

const user = {
  id: 'user-1',
  name: 'Sami',
  email: 'sami@example.com',
  createdAt: '2026-12-20T00:00:00.000Z',
};

describe('journal form validation', () => {
  const today = new Date(2026, 11, 23, 9);
  const valid = {
    recipe: { id: 'recipe-1', title: 'Crêpes' },
    photoUri: 'file:///plat.jpg',
    dateText: '23/12/2026',
    rating: 4,
    comment: '  Très bonnes.  ',
  };

  it('reads and writes dates as JJ/MM/AAAA', () => {
    expect(parseDate('31/02/2026')).toBeNull();
    expect(parseDate('2026-12-20')).toBeNull();
    const date = parseDate('5/1/2026');
    expect(date && formatDate(date.toISOString())).toBe('05/01/2026');
  });

  it('gives the store input when the form is valid', () => {
    const result = validateJournalDraft(valid, today);
    expect(result.isValid && result.input).toMatchObject({
      recipeId: 'recipe-1',
      recipeTitle: 'Crêpes',
      rating: 4,
      comment: 'Très bonnes.',
    });
  });

  it('refuses an empty form and a future date', () => {
    const empty = validateJournalDraft(
      { recipe: null, photoUri: '', dateText: '', rating: 0, comment: '' },
      today,
    );
    expect(!empty.isValid && Object.keys(empty.errors).sort()).toEqual([
      'date',
      'photo',
      'rating',
      'recipe',
    ]);
    const future = validateJournalDraft(
      { ...valid, dateText: '24/12/2026' },
      today,
    );
    expect(!future.isValid && future.errors.date).toBe(
      'La date ne peut pas être dans le futur.',
    );
  });
});

describe('journal screens (F9)', () => {
  const navigationRef = createNavigationContainerRef<RootStackParamList>();
  let renderer: ReactTestRenderer.ReactTestRenderer;

  const run = (action: () => unknown) =>
    act(async () => {
      await action();
    });
  const press = async (title: string) => {
    const button = renderer.root
      .findAllByType(Button)
      .find(item => item.props.title === title);
    if (!button) {
      throw new Error(`Button not found: ${title}`);
    }
    await run(() => button.props.onPress());
  };
  const texts = () =>
    renderer.root
      .findAll(node => String(node.type) === 'Text')
      .map(node => [node.props.children].flat().join(''));

  beforeEach(async () => {
    configureRecipeRepository({ delayMs: 0 });
    useAuthStore.setState({ user });
    useJournalStore.setState({ byUser: {} });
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
    await run(() =>
      navigationRef.navigate('App', {
        screen: 'Journal',
        params: { screen: 'JournalList' },
      }),
    );
  });

  afterEach(async () => {
    await act(async () => renderer.unmount());
  });

  it('shows an empty journal', () => {
    expect(texts()).toContain(
      "Aucune entrée pour l'instant. Ajoutez votre premier plat réalisé.",
    );
  });

  it('creates an entry, shows its detail, then lists it with the average', async () => {
    await press('Nouvelle entrée');

    // Nothing filled: the errors appear and nothing is saved
    await press("Enregistrer l'entrée");
    expect(texts()).toContain('Choisissez la recette réalisée.');
    expect(useJournalStore.getState().byUser[user.id]).toBeUndefined();

    const recipe = useRecipesStore.getState().catalogRecipes[0];
    if (!recipe) {
      throw new Error('Catalog not loaded');
    }
    const search = renderer.root
      .findAllByType(Input)
      .find(item => item.props.placeholder === 'Rechercher une recette');
    await run(() => search?.props.onChangeText(recipe.title));
    const [suggestion] = renderer.root.findAll(
      node =>
        typeof node.type !== 'string' &&
        node.props.testID === `recipe-option-${recipe.id}`,
    );
    await run(() => suggestion?.props.onPress());
    // The recipe is chosen: its error goes away at once
    expect(texts()).not.toContain('Choisissez la recette réalisée.');
    await press('Galerie');
    await run(() =>
      renderer.root
        .findAllByType(RatingStars)
        .find(item => item.props.onChange)
        ?.props.onChange(5),
    );
    await press("Enregistrer l'entrée");

    expect(navigationRef.getCurrentRoute()?.name).toBe('JournalDetail');
    expect(texts()).toContain(recipe.title);

    await run(() => navigationRef.goBack());
    expect(navigationRef.getCurrentRoute()?.name).toBe('JournalList');
    const cards = renderer.root.findAllByType(JournalEntryCard);
    expect(cards).toHaveLength(1);
    expect(cards[0]?.props.entry).toMatchObject({
      recipeId: recipe.id,
      photoUri: 'file:///documents/plat.jpg',
      rating: 5,
    });
    expect(texts()).toContain('1 plat · note moyenne 5');
  });

  it('says so when the entry does not exist', async () => {
    await run(() =>
      navigationRef.navigate('App', {
        screen: 'Journal',
        params: { screen: 'JournalDetail', params: { entryId: 'unknown' } },
      }),
    );
    expect(texts()).toContain("Cette entrée n'existe pas ou a été supprimée.");
  });
});
