import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useStoresHydrated } from '../src/hooks/useStoresHydrated';
import { useAuthStore } from '../src/store/useAuthStore';
import { useFavoritesStore } from '../src/store/useFavoritesStore';
import { useJournalStore } from '../src/store/useJournalStore';
import { useRecipesStore } from '../src/store/useRecipesStore';
import { useShoppingStore } from '../src/store/useShoppingStore';

/** Store whose restoration ends only when `finish` is called. */
function createSlowStore(name: string) {
  let finish: () => void = () => {};
  const saved = new Promise<string | null>(resolve => {
    finish = () => resolve(null);
  });
  const store = create<{ count: number }>()(
    persist(() => ({ count: 0 }), {
      name,
      storage: createJSONStorage(() => ({
        getItem: () => saved,
        setItem: () => {},
        removeItem: () => {},
      })),
    }),
  );
  return { store, finish: () => finish() };
}

type Stores = Parameters<typeof useStoresHydrated>[0];

function Probe({ stores }: { stores?: Stores }) {
  return <Text>{useStoresHydrated(stores) ? 'ready' : 'waiting'}</Text>;
}

async function render(stores?: Stores) {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    renderer = ReactTestRenderer.create(<Probe stores={stores} />);
  });
  return () => renderer.root.findByType(Text).props.children;
}

describe('useStoresHydrated (D8)', () => {
  it('waits until every store is restored', async () => {
    const first = createSlowStore('first');
    const second = createSlowStore('second');
    const text = await render([first.store, second.store]);
    expect(text()).toBe('waiting');

    await act(async () => first.finish());
    expect(text()).toBe('waiting');

    await act(async () => second.finish());
    expect(text()).toBe('ready');
  });

  it('is ready at once for the app stores, because MMKV is synchronous', async () => {
    const text = await render();
    expect(text()).toBe('ready');
  });

  it.each([
    ['useAuthStore', useAuthStore],
    ['useRecipesStore', useRecipesStore],
    ['useFavoritesStore', useFavoritesStore],
    ['useJournalStore', useJournalStore],
    ['useShoppingStore', useShoppingStore],
  ])('waits for %s', async (_name, store) => {
    const spy = jest.spyOn(store.persist, 'hasHydrated').mockReturnValue(false);
    const text = await render();
    expect(text()).toBe('waiting');
    spy.mockRestore();
  });
});
