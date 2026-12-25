import React from 'react';
import { Linking } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import {
  createNavigationContainerRef,
  NavigationContainer,
} from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Button } from '../src/components';
import { ThemeProvider } from '../src/context/ThemeContext';
import { RecipeNotFoundError } from '../src/errors/RecipeNotFoundError';
import { RootNavigator } from '../src/navigation/RootNavigator';
import type { RootStackParamList } from '../src/navigation/types';
import { configureRecipeRepository } from '../src/repositories';
import { useAuthStore } from '../src/store/useAuthStore';
import { useRecipesStore } from '../src/store/useRecipesStore';
import type { Recipe } from '../src/types';
import {
  INVALID_RECIPE_QR,
  parseRecipeQr,
  resolveScannedRecipe,
} from '../src/utils/recipeQr';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

// Root __mocks__ file: Jest has no camera, the test sends the scanned codes
jest.mock('react-native-vision-camera-barcode-scanner');
jest.mock('react-native-vision-camera');

type ScannerMock = {
  __scanner: {
    onBarcodeScanned: ((codes: { rawValue?: string }[]) => void) | null;
  };
};
const { __scanner: scanner } = jest.requireMock<ScannerMock>(
  'react-native-vision-camera-barcode-scanner',
);
const cameraMock = jest.requireMock<{
  useCameraPermission: () => unknown;
}>('react-native-vision-camera');

const recipe: Recipe = {
  id: 'rec-001',
  title: 'Velouté de Potimarron',
  description: 'Maison.',
  category: 'Entrée',
  difficulty: 'easy',
  prepTime: 10,
  cookTime: 20,
  servings: 4,
  ingredients: [{ name: 'Potimarron', quantity: 1, unit: 'pièce' }],
  steps: ['Cuire.'],
  imageUri: 'https://example.com/r.jpg',
};

describe('parseRecipeQr / resolveScannedRecipe (G6)', () => {
  it('reads the id of a cooknote://recipe/{id} link', () => {
    expect(parseRecipeQr('cooknote://recipe/rec-001')).toBe('rec-001');
    expect(parseRecipeQr('  cooknote://recipe/r-001 ')).toBe('r-001');
    expect(parseRecipeQr('https://example.com')).toBeNull();
    expect(parseRecipeQr('cooknote://recipe/')).toBeNull();
    expect(parseRecipeQr('cooknote://recipe/a/b')).toBeNull();
  });

  it('throws RecipeNotFoundError for an unknown id', () => {
    const find = (id: string) => (id === recipe.id ? recipe : undefined);
    expect(resolveScannedRecipe('cooknote://recipe/rec-001', find)).toBe(
      recipe,
    );
    expect(() =>
      resolveScannedRecipe('cooknote://recipe/rec-999', find),
    ).toThrow(RecipeNotFoundError);
    expect(() => resolveScannedRecipe('hello', find)).toThrow(
      INVALID_RECIPE_QR,
    );
  });
});

describe('Scan screen (G6)', () => {
  const navigationRef = createNavigationContainerRef<RootStackParamList>();
  let renderer: ReactTestRenderer.ReactTestRenderer;

  const press = async (title: string) => {
    const button = renderer.root
      .findAllByType(Button)
      .filter(item => item.props.title === title)
      .pop();
    await act(async () => {
      button?.props.onPress();
    });
  };

  const scan = async (rawValue: string) => {
    await act(async () => {
      scanner.onBarcodeScanned?.([{ rawValue }]);
    });
  };

  const screenText = () =>
    renderer.root
      .findAll(node => typeof node.props.children === 'string')
      .map(node => node.props.children as string)
      .join(' | ');

  const openScanFromJournalForm = async () => {
    await act(async () => {
      navigationRef.navigate('App', {
        screen: 'Journal',
        params: { screen: 'JournalForm' },
      });
    });
    await press('Scanner un QR code');
    expect(navigationRef.getCurrentRoute()?.name).toBe('Scan');
  };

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
    useRecipesStore.setState({ catalogRecipes: [recipe], customRecipes: [] });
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

  it('chooses the scanned recipe in the new journal entry', async () => {
    await openScanFromJournalForm();
    await scan('cooknote://recipe/rec-001');

    expect(navigationRef.getCurrentRoute()?.name).toBe('JournalForm');
    expect(screenText()).toContain('Velouté de Potimarron');
    expect(screenText()).toContain('Changer');
  });

  it('shows a clear message for an unknown id and can scan again', async () => {
    await openScanFromJournalForm();
    await scan('cooknote://recipe/rec-999');

    expect(navigationRef.getCurrentRoute()?.name).toBe('Scan');
    expect(screenText()).toContain('Recette introuvable');
    expect(screenText()).toContain('rec-999');

    await press('Scanner un autre QR code');
    await scan('cooknote://recipe/rec-001');
    expect(navigationRef.getCurrentRoute()?.name).toBe('JournalForm');
  });

  it('refuses a QR code that is not a CookNote recipe', async () => {
    await openScanFromJournalForm();
    await scan('https://example.com');

    expect(navigationRef.getCurrentRoute()?.name).toBe('Scan');
    expect(screenText()).toContain("n'est pas une recette CookNote");
  });

  it('offers the settings when the camera permission is refused', async () => {
    const original = cameraMock.useCameraPermission;
    cameraMock.useCameraPermission = () => ({
      hasPermission: false,
      canRequestPermission: false,
      requestPermission: jest.fn(async () => false),
    });
    const openSettings = jest
      .spyOn(Linking, 'openSettings')
      .mockResolvedValue(undefined);

    try {
      await openScanFromJournalForm();
      expect(screenText()).toContain("L'accès à la caméra est nécessaire");
      await press('Ouvrir les réglages');
      expect(openSettings).toHaveBeenCalled();
    } finally {
      cameraMock.useCameraPermission = original;
      openSettings.mockRestore();
    }
  });
});
