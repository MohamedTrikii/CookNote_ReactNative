import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { storage } from '../src/store/storage';
import { useAuthStore } from '../src/store/useAuthStore';
import {
  averageRating,
  type JournalEntryInput,
  useAverageRating,
  useJournalActions,
  useJournalEntries,
  useJournalStore,
} from '../src/store/useJournalStore';

const crepes: JournalEntryInput = {
  recipeId: 'recipe-crepes',
  recipeTitle: 'Crêpes',
  photoUri: 'file:///crepes.jpg',
  date: '2026-12-20',
  rating: 4,
  comment: 'Très bonnes.',
};
const soupe: JournalEntryInput = {
  ...crepes,
  recipeId: 'recipe-soupe',
  recipeTitle: 'Soupe',
  rating: 3,
  comment: 'Un peu fade.',
};

const sami = {
  id: 'user-sami',
  name: 'Sami',
  email: 'sami@example.com',
  createdAt: '2026-12-21T00:00:00.000Z',
};
const lina = { ...sami, id: 'user-lina', name: 'Lina', email: 'lina@example.com' };

const journal = () => useJournalStore.getState();
const entriesOf = (userId: string) => journal().byUser[userId] ?? [];

describe('useJournalStore (D6)', () => {
  beforeEach(() => {
    storage.clearAll();
    useJournalStore.setState({ byUser: {} });
    useAuthStore.setState({ user: null });
  });

  it('adds entries, newest first, with an id and a creation date', () => {
    const first = journal().addEntry(sami.id, crepes);
    const second = journal().addEntry(sami.id, soupe);

    expect(first).toMatchObject(crepes);
    expect(first.id).not.toBe(second.id);
    expect(typeof first.createdAt).toBe('string');
    expect(entriesOf(sami.id).map(entry => entry.recipeTitle)).toEqual([
      'Soupe',
      'Crêpes',
    ]);
  });

  it('updates an entry but keeps its id and creation date', () => {
    const entry = journal().addEntry(sami.id, crepes);

    journal().updateEntry(sami.id, entry.id, {
      rating: 5,
      comment: 'Encore meilleures.',
    });

    expect(entriesOf(sami.id)).toEqual([
      { ...entry, rating: 5, comment: 'Encore meilleures.' },
    ]);
  });

  it('deletes an entry', () => {
    const entry = journal().addEntry(sami.id, crepes);
    journal().addEntry(sami.id, soupe);

    journal().deleteEntry(sami.id, entry.id);

    expect(entriesOf(sami.id).map(item => item.recipeTitle)).toEqual(['Soupe']);
  });

  it('refuses a rating outside 1 to 5', () => {
    expect(() => journal().addEntry(sami.id, { ...crepes, rating: 0 })).toThrow(
      RangeError,
    );
    expect(() => journal().addEntry(sami.id, { ...crepes, rating: 6 })).toThrow(
      RangeError,
    );
    expect(() =>
      journal().addEntry(sami.id, { ...crepes, rating: 3.5 }),
    ).toThrow(RangeError);

    const entry = journal().addEntry(sami.id, crepes);
    expect(() =>
      journal().updateEntry(sami.id, entry.id, { rating: 9 }),
    ).toThrow(RangeError);
    expect(entriesOf(sami.id)[0]?.rating).toBe(4);
  });

  it('computes the average rating', () => {
    expect(averageRating([])).toBeNull();

    journal().addEntry(sami.id, crepes);
    journal().addEntry(sami.id, soupe);
    journal().addEntry(sami.id, { ...soupe, rating: 4 });

    // (4 + 3 + 4) / 3 = 3.67, rounded to one decimal
    expect(averageRating(entriesOf(sami.id))).toBe(3.7);
  });

  it('keeps the journal of each user apart, also after a restart', async () => {
    journal().addEntry(sami.id, crepes);
    journal().addEntry(lina.id, soupe);
    const before = journal().byUser;
    const saved = storage.getString('cooknote-journal');

    // Restart: the memory is empty, only MMKV keeps the data
    useJournalStore.setState({ byUser: {} });
    storage.set('cooknote-journal', saved ?? '');
    await useJournalStore.persist.rehydrate();

    expect(journal().byUser).toEqual(before);
    expect(entriesOf(sami.id).map(entry => entry.recipeTitle)).toEqual([
      'Crêpes',
    ]);
    expect(entriesOf(lina.id).map(entry => entry.recipeTitle)).toEqual([
      'Soupe',
    ]);
  });

  it('gives the hooks the journal of the connected user only', async () => {
    journal().addEntry(lina.id, soupe);
    let actions!: ReturnType<typeof useJournalActions>;

    function Probe() {
      actions = useJournalActions();
      const count = useJournalEntries().length;
      const average = useAverageRating();
      return <Text>{`${count} ${average ?? '-'}`}</Text>;
    }

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      useAuthStore.setState({ user: sami });
      renderer = ReactTestRenderer.create(<Probe />);
    });
    const text = () => renderer.root.findByType(Text).props.children;
    expect(text()).toBe('0 -');

    let added: ReturnType<typeof actions.addEntry>;
    await act(async () => {
      added = actions.addEntry(crepes);
    });
    expect(text()).toBe('1 4');

    await act(async () => actions.updateEntry(added?.id ?? '', { rating: 2 }));
    expect(text()).toBe('1 2');

    await act(async () => actions.deleteEntry(added?.id ?? ''));
    expect(text()).toBe('0 -');

    // Lina keeps her own journal
    await act(async () => {
      useAuthStore.setState({ user: lina });
    });
    expect(text()).toBe('1 3');

    // Without a session nothing is shown and nothing is saved
    await act(async () => {
      useAuthStore.setState({ user: null });
    });
    expect(text()).toBe('0 -');
    expect(actions.addEntry(crepes)).toBeUndefined();
    expect(Object.keys(journal().byUser)).toEqual([lina.id, sami.id]);

    await act(async () => renderer.unmount());
  });
});
