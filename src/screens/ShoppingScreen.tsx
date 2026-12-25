import React, { useMemo, useState } from 'react';
import { Alert, SectionList, StyleSheet, View } from 'react-native';
import {
  AppLayout,
  Button,
  ProfileButton,
  SegmentedControl,
  ShoppingItemRow,
  Text,
} from '../components';
import { useTheme } from '../hooks/useTheme';
import type { AppTabsScreenProps } from '../navigation/types';
import {
  countShopping,
  useShoppingActions,
  useShoppingItems,
  useShoppingProgress,
} from '../store/useShoppingStore';
import { mergeShoppingItems } from '../utils/mergeShoppingItems';
import { groupShoppingByRecipe } from '../utils/shoppingSections';

type ViewMode = 'recipe' | 'merged';

const VIEW_MODES = [
  { value: 'recipe', label: 'Par recette' },
  { value: 'merged', label: 'Fusionnée' },
] as const;

function ItemSeparator(): React.JSX.Element {
  return <View style={styles.itemSeparator} />;
}

/** Shopping list grouped by recipe (F8 #55) or with merged ingredients (X2 #72). */
export function ShoppingScreen({
  navigation,
}: AppTabsScreenProps<'Shopping'>): React.JSX.Element {
  const { theme } = useTheme();
  const items = useShoppingItems();
  const progress = useShoppingProgress();
  const { toggleChecked, setChecked, removeChecked, clear } =
    useShoppingActions();
  const [mode, setMode] = useState<ViewMode>('recipe');

  // Derived from the store: merging never changes the saved items
  const merged = useMemo(() => mergeShoppingItems(items), [items]);
  const sections = useMemo(
    () =>
      mode === 'merged'
        ? [{ key: 'merged', title: 'Tous les ingrédients', data: merged }]
        : groupShoppingByRecipe(items),
    [items, merged, mode],
  );
  const { checked, total } =
    mode === 'merged' ? countShopping(merged) : progress;

  const toggleMerged = (lineId: string) => {
    const line = merged.find(item => item.id === lineId);
    if (line) {
      setChecked(line.itemIds, !line.checked);
    }
  };

  const confirmClear = () =>
    Alert.alert(
      'Tout vider ?',
      'Tous les articles de la liste seront supprimés.',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Tout vider', style: 'destructive', onPress: clear },
      ],
    );

  const header =
    total > 0 ? (
      <View style={{ gap: theme.spacing.sm, marginBottom: theme.spacing.sm }}>
        <SegmentedControl
          options={VIEW_MODES}
          value={mode}
          onChange={setMode}
        />
        <Text variant="h3">
          {checked} / {total} articles achetés
        </Text>
        <View style={[styles.actions, { gap: theme.spacing.sm }]}>
          <Button
            title="Supprimer les cochés"
            variant="outline"
            size="sm"
            onPress={removeChecked}
            disabled={checked === 0}
            style={styles.action}
          />
          <Button
            title="Tout vider"
            variant="danger"
            size="sm"
            onPress={confirmClear}
            style={styles.action}
          />
        </View>
      </View>
    ) : undefined;

  return (
    <AppLayout
      header={{
        title: 'Courses',
        rightAction: (
          <ProfileButton onPress={() => navigation.navigate('Profile')} />
        ),
      }}
    >
      <SectionList
        sections={total > 0 ? sections : []}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <ShoppingItemRow
            item={item}
            onToggle={mode === 'merged' ? toggleMerged : toggleChecked}
          />
        )}
        renderSectionHeader={({ section }) => (
          <Text
            variant="label"
            color="textSecondary"
            style={{
              backgroundColor: theme.colors.background,
              paddingTop: theme.spacing.md,
              paddingBottom: theme.spacing.sm,
            }}
          >
            {section.title}
          </Text>
        )}
        ItemSeparatorComponent={ItemSeparator}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <Text
            color="textSecondary"
            align="center"
            style={{ marginTop: theme.spacing.xl }}
          >
            Votre liste est vide. Ajoutez les ingrédients d'une recette depuis
            sa fiche.
          </Text>
        }
        contentContainerStyle={{ padding: theme.spacing.md }}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
  },
  action: {
    flex: 1,
  },
  itemSeparator: {
    height: 8,
  },
});
