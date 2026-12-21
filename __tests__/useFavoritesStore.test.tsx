import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { storage } from '../src/store/storage';
import { useAuthStore } from '../src/store/useAuthStore';
import {
  useFavoritesCount,
  useFavoritesStore,
  useIsFavorite,
  useToggleFavorite,
} from '../src/store/useFavoritesStore';

const sami = {
  id: 'user-sami',
  name: 'Sami',
  email: 'sami@example.com',
  createdAt: '2026-12-21T00:00:00.000Z',
};

const lina = { ...sami, id: 'user-lina', name: 'Lina', email: 'lina@example.com' };

const favorites = () => useFavoritesStore.getState();

describe('useFavoritesStore (D4)', () => {
  beforeEach(() => {
    storage.clearAll();
    useFavoritesStore.setState({ byUser: {} });
    useAuthStore.setState({ user: null });
  });

  it('adds then removes a favorite', () => {
    favorites().toggle(sami.id, 'recipe-1');
    expect(favorites().byUser[sami.id]).toEqual(['recipe-1']);

    favorites().toggle(sami.id, 'recipe-1');
    expect(favorites().byUser[sami.id]).toEqual([]);
  });

  it('keeps the favorites of each user apart', () => {
    favorites().toggle(sami.id, 'recipe-1');
    favorites().toggle(lina.id, 'recipe-2');

    expect(favorites().byUser[sami.id]).toEqual(['recipe-1']);
    expect(favorites().byUser[lina.id]).toEqual(['recipe-2']);

    favorites().clear(sami.id);
    expect(favorites().byUser[sami.id]).toBeUndefined();
    expect(favorites().byUser[lina.id]).toEqual(['recipe-2']);
  });

  it('restores the favorites of each user after a restart', async () => {
    favorites().toggle(sami.id, 'recipe-1');
    favorites().toggle(lina.id, 'recipe-2');
    const saved = storage.getString('cooknote-favorites');

    // Restart: the memory is empty, only MMKV keeps the data
    useFavoritesStore.setState({ byUser: {} });
    storage.set('cooknote-favorites', saved ?? '');
    await useFavoritesStore.persist.rehydrate();

    expect(favorites().byUser).toEqual({
      [sami.id]: ['recipe-1'],
      [lina.id]: ['recipe-2'],
    });
  });

  it('gives the hooks the favorites of the connected user only', async () => {
    favorites().toggle(lina.id, 'recipe-2');
    let toggle: (id: string) => void = () => {};

    function Probe() {
      toggle = useToggleFavorite();
      const isFavorite = useIsFavorite('recipe-1');
      const count = useFavoritesCount();
      return <Text>{`${isFavorite} ${count}`}</Text>;
    }

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      useAuthStore.setState({ user: sami });
      renderer = ReactTestRenderer.create(<Probe />);
    });
    const text = () => renderer.root.findByType(Text).props.children;
    expect(text()).toBe('false 0');

    await act(async () => toggle('recipe-1'));
    expect(text()).toBe('true 1');

    // Lina sees her own favorite, not the one of Sami
    await act(async () => {
      useAuthStore.setState({ user: lina });
    });
    expect(text()).toBe('false 1');

    // Without a session nothing is shown and nothing is saved
    await act(async () => {
      useAuthStore.setState({ user: null });
    });
    expect(text()).toBe('false 0');
    await act(async () => toggle('recipe-3'));
    expect(Object.keys(favorites().byUser)).toEqual([lina.id, sami.id]);

    await act(async () => renderer.unmount());
  });
});
