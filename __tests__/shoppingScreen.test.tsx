import React from 'react';
import { Alert, SectionList } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Button, SegmentedControl, ShoppingItemRow } from '../src/components';
import { ThemeProvider } from '../src/context/ThemeContext';
import type { AppTabsScreenProps } from '../src/navigation/types';
import { ShoppingScreen } from '../src/screens/ShoppingScreen';
import { useAuthStore } from '../src/store/useAuthStore';
import { useShoppingStore } from '../src/store/useShoppingStore';
import type { ShoppingItem } from '../src/types';
import {
  groupShoppingByRecipe,
  OTHER_SECTION_TITLE,
} from '../src/utils/shoppingSections';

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

const item = (
  id: string,
  name: string,
  recipe?: { id: string; title: string },
  checked = false,
): ShoppingItem => ({
  id,
  name,
  quantity: 100,
  unit: 'g',
  checked,
  recipeId: recipe?.id,
  recipeTitle: recipe?.title,
});

const crepes = { id: 'r-crepes', title: 'Crêpes' };
const soupe = { id: 'r-soupe', title: 'Soupe' };

let renderer: ReactTestRenderer.ReactTestRenderer;

async function renderScreen() {
  const props = {
    navigation: { navigate: jest.fn() },
    route: { key: 'Shopping', name: 'Shopping' },
  } as unknown as AppTabsScreenProps<'Shopping'>;
  await act(async () => {
    renderer = ReactTestRenderer.create(
      <SafeAreaProvider>
        <ThemeProvider>
          <NavigationContainer>
            <ShoppingScreen {...props} />
          </NavigationContainer>
        </ThemeProvider>
      </SafeAreaProvider>,
    );
  });
}

const texts = () =>
  renderer.root
    .findAll(node => String(node.type) === 'Text')
    .map(node => [node.props.children].flat().join(''))
    .join(' | ');

const button = (title: string) =>
  renderer.root
    .findAllByType(Button)
    .find(candidate => candidate.props.title === title);

const rows = () => renderer.root.findAllByType(ShoppingItemRow);
const itemsOfUser = () => useShoppingStore.getState().byUser[user.id] ?? [];

describe('ShoppingScreen (F8)', () => {
  beforeEach(() => {
    useAuthStore.setState({ user });
    useShoppingStore.setState({
      byUser: {
        [user.id]: [
          item('1', 'Farine', crepes),
          item('2', 'Oignon', soupe),
          item('3', 'Lait', crepes),
          item('4', 'Sel'),
        ],
      },
    });
  });

  afterEach(async () => {
    await act(async () => renderer?.unmount());
    jest.restoreAllMocks();
  });

  it('groups items by recipe in the order they were added', () => {
    const sections = groupShoppingByRecipe(itemsOfUser());
    expect(sections.map(section => section.title)).toEqual([
      'Crêpes',
      'Soupe',
      OTHER_SECTION_TITLE,
    ]);
    expect(sections[0]?.data.map(entry => entry.name)).toEqual([
      'Farine',
      'Lait',
    ]);
  });

  it('shows a SectionList with the counter', async () => {
    await renderScreen();
    const list = renderer.root.findByType(SectionList);
    expect(list.props.sections).toHaveLength(3);
    expect(rows()).toHaveLength(4);
    expect(texts()).toContain('0 / 4 articles achetés');
    expect(button('Supprimer les cochés')?.props.disabled).toBe(true);
  });

  it('checks and unchecks an item and updates the counter', async () => {
    await renderScreen();
    await act(async () => rows()[0]?.props.onToggle('1'));
    expect(texts()).toContain('1 / 4 articles achetés');
    expect(rows()[0]?.props.item.checked).toBe(true);

    await act(async () => rows()[0]?.props.onToggle('1'));
    expect(texts()).toContain('0 / 4 articles achetés');
  });

  it('removes only the checked items', async () => {
    await renderScreen();
    await act(async () => rows()[0]?.props.onToggle('1'));
    await act(async () => rows()[1]?.props.onToggle('2'));
    await act(async () => button('Supprimer les cochés')?.props.onPress());

    expect(itemsOfUser().map(entry => entry.name)).toEqual(['Lait', 'Sel']);
    expect(texts()).toContain('0 / 2 articles achetés');
  });

  it('merges identical ingredients and checks them together (X2)', async () => {
    useShoppingStore.setState({
      byUser: {
        [user.id]: [
          item('1', 'Beurre', crepes),
          item('2', 'Oignon', soupe),
          item('3', 'beurre ', soupe),
        ],
      },
    });
    await renderScreen();
    const showAs = (mode: string) =>
      act(async () =>
        renderer.root.findByType(SegmentedControl).props.onChange(mode),
      );

    // By recipe first (F8): nothing is merged
    expect(rows()).toHaveLength(3);

    await showAs('merged');
    expect(rows().map(row => row.props.item.name)).toEqual([
      'Beurre',
      'Oignon',
    ]);
    expect(rows()[0]?.props.item.quantity).toBe(200);
    expect(texts()).toContain('0 / 2 articles achetés');

    await act(async () => rows()[0]?.props.onToggle(rows()[0]?.props.item.id));
    expect(texts()).toContain('1 / 2 articles achetés');

    // Both original items are checked, and the saved list is still complete
    await showAs('recipe');
    expect(rows()).toHaveLength(3);
    expect(texts()).toContain('2 / 3 articles achetés');

    await showAs('merged');
    await act(async () => button('Supprimer les cochés')?.props.onPress());
    expect(itemsOfUser().map(entry => entry.name)).toEqual(['Oignon']);
  });

  it('asks before emptying the list, then shows the empty message', async () => {
    const alert = jest.spyOn(Alert, 'alert');
    await renderScreen();
    await act(async () => button('Tout vider')?.props.onPress());

    expect(alert).toHaveBeenCalledTimes(1);
    expect(itemsOfUser()).toHaveLength(4);
    const choices = alert.mock.calls[0]?.[2] ?? [];
    const confirm = choices.find(choice => choice.text === 'Tout vider');
    await act(async () => confirm?.onPress?.());

    expect(itemsOfUser()).toHaveLength(0);
    expect(texts()).toContain('Votre liste est vide');
    expect(button('Tout vider')).toBeUndefined();
  });
});
