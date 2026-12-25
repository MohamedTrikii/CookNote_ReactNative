import React, { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import {
  AppLayout,
  Button,
  CameraModal,
  Input,
  RatingStars,
  Text,
} from '../components';
import { usePhotoPicker } from '../hooks/usePhotoPicker';
import { useTheme } from '../hooks/useTheme';
import type { JournalStackScreenProps } from '../navigation/types';
import { useAuthStore } from '../store/useAuthStore';
import { useJournalActions } from '../store/useJournalStore';
import { filterRecipeList, useRecipesStore } from '../store/useRecipesStore';
import type { Recipe } from '../types';
import {
  formatDate,
  validateJournalDraft,
  type JournalErrors,
  type JournalField,
} from '../utils/journalValidation';
import { findRecipeForUser } from '../utils/recipeQr';

/** Only a few matches, so a short list is enough here (no FlatList). */
const MAX_SUGGESTIONS = 5;

/** New journal entry (F9): recipe, photo, date, rating and comment. */
export function JournalFormScreen({
  navigation,
  route,
}: JournalStackScreenProps<'JournalForm'>): React.JSX.Element {
  const { theme } = useTheme();
  const userId = useAuthStore(state => state.user?.id);
  const { addEntry } = useJournalActions();

  // Several values: useShallow (p.290). The two lists are read as they are
  // and merged in useMemo, as a new array in a selector would render forever.
  const {
    catalogRecipes,
    customRecipes,
    loading,
    error: loadError,
    fetchCatalog,
    retry,
  } = useRecipesStore(
    useShallow(state => ({
      catalogRecipes: state.catalogRecipes,
      customRecipes: state.customRecipes,
      loading: state.loading,
      error: state.error,
      fetchCatalog: state.fetchCatalog,
      retry: state.retry,
    })),
  );

  const {
    pickFromGallery,
    openCamera,
    closeCamera,
    handleCameraCapture,
    openSettings,
    isCameraOpen,
    permissionDenied,
    loading: photoLoading,
    error: photoError,
  } = usePhotoPicker();

  const [query, setQuery] = useState('');
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [photoUri, setPhotoUri] = useState('');
  const [dateText, setDateText] = useState(() =>
    formatDate(new Date().toISOString()),
  );
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<JournalErrors>({});

  // A corrected field loses its error at once, without waiting for the next save
  const clearError = (field: JournalField) =>
    setErrors(prev => {
      if (!prev[field]) {
        return prev;
      }
      const next = { ...prev };
      delete next[field];
      return next;
    });

  // Recipe chosen with the QR code (G6): the Scan modal comes back with popTo
  const scannedRecipeId = route.params?.scannedRecipeId;
  useEffect(() => {
    if (!scannedRecipeId) {
      return;
    }
    const scanned = findRecipeForUser(
      scannedRecipeId,
      catalogRecipes,
      customRecipes,
      userId,
    );
    if (scanned) {
      setRecipe(scanned);
      setQuery('');
      setErrors(prev => {
        const next = { ...prev };
        delete next.recipe;
        return next;
      });
    }
    // Clear the param so "Changer" does not bring the same recipe back
    navigation.setParams({ scannedRecipeId: undefined });
  }, [catalogRecipes, customRecipes, navigation, scannedRecipeId, userId]);

  useEffect(() => {
    if (catalogRecipes.length === 0 && !loading && !loadError) {
      fetchCatalog();
    }
  }, [catalogRecipes.length, fetchCatalog, loadError, loading]);

  const suggestions = useMemo(() => {
    const mine = customRecipes.filter(item => item.createdBy === userId);
    return filterRecipeList([...mine, ...catalogRecipes], { query }).slice(
      0,
      MAX_SUGGESTIONS,
    );
  }, [catalogRecipes, customRecipes, query, userId]);

  const handlePickGallery = async () => {
    const uri = await pickFromGallery();
    if (uri) {
      setPhotoUri(uri);
      clearError('photo');
    }
  };

  const handleCapture = async (tempPath: string) => {
    const uri = await handleCameraCapture(tempPath);
    if (uri) {
      setPhotoUri(uri);
      clearError('photo');
    }
  };

  const handleSubmit = () => {
    const result = validateJournalDraft({
      recipe,
      photoUri,
      dateText,
      rating,
      comment,
    });
    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }
    const entry = addEntry(result.input);
    if (entry) {
      // The detail replaces the form, so back returns to the journal
      navigation.replace('JournalDetail', { entryId: entry.id });
    }
  };

  return (
    <AppLayout
      scrollable
      padded
      keyboardAvoiding
      header={{
        title: 'Nouvelle entrée',
        showBack: true,
        onBack: () => navigation.goBack(),
      }}
      contentStyle={{ gap: theme.spacing.md, paddingBottom: theme.spacing.xl }}
    >
      <View style={{ gap: theme.spacing.sm }}>
        <Text variant="label">Recette réalisée</Text>
        {recipe ? (
          <View style={styles.row}>
            <Text style={styles.flexOne} numberOfLines={1}>
              {recipe.title}
            </Text>
            <Button
              title="Changer"
              size="sm"
              variant="ghost"
              onPress={() => setRecipe(null)}
            />
          </View>
        ) : (
          <>
            <Input
              value={query}
              onChangeText={setQuery}
              placeholder="Rechercher une recette"
              autoCapitalize="none"
            />
            {loading && suggestions.length === 0 ? (
              <Text variant="caption" color="textSecondary">
                Chargement des recettes...
              </Text>
            ) : null}
            {loadError ? (
              <View style={styles.row}>
                <Text variant="caption" color="error" style={styles.flexOne}>
                  {loadError}
                </Text>
                <Button
                  title="Réessayer"
                  size="sm"
                  variant="outline"
                  onPress={() => {
                    retry();
                  }}
                />
              </View>
            ) : null}
            {!loading && !loadError && suggestions.length === 0 ? (
              <Text variant="caption" color="textSecondary">
                Aucune recette trouvée.
              </Text>
            ) : null}
            {suggestions.map(item => (
              <Pressable
                key={item.id}
                onPress={() => {
                  setRecipe(item);
                  clearError('recipe');
                  setQuery('');
                }}
                accessibilityRole="button"
                accessibilityLabel={item.title}
                testID={`recipe-option-${item.id}`}
                style={({ pressed }) => [
                  styles.suggestion,
                  {
                    borderColor: theme.colors.border,
                    backgroundColor: pressed
                      ? theme.colors.surfaceElevated
                      : theme.colors.surface,
                    borderRadius: theme.borderRadius.md,
                    padding: theme.spacing.sm,
                  },
                ]}
              >
                <Text numberOfLines={1}>{item.title}</Text>
                <Text variant="caption" color="textSecondary">
                  {item.category}
                </Text>
              </Pressable>
            ))}
            <Button
              title="Scanner un QR code"
              variant="outline"
              size="sm"
              onPress={() => navigation.navigate('Scan')}
            />
          </>
        )}
        {errors.recipe ? (
          <Text variant="caption" color="error">
            {errors.recipe}
          </Text>
        ) : null}
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <Text variant="label">Photo du plat</Text>
        {photoUri ? (
          <Image
            source={{ uri: photoUri }}
            style={[
              styles.photo,
              {
                borderRadius: theme.borderRadius.md,
                backgroundColor: theme.colors.surfaceElevated,
              },
            ]}
            resizeMode="cover"
          />
        ) : null}
        <View style={styles.row}>
          <Button
            title="Caméra"
            variant="outline"
            size="sm"
            loading={photoLoading}
            onPress={() => {
              openCamera();
            }}
            style={styles.flexOne}
          />
          <Button
            title="Galerie"
            variant="outline"
            size="sm"
            loading={photoLoading}
            onPress={handlePickGallery}
            style={styles.flexOne}
          />
        </View>
        {photoError ? (
          <Text variant="caption" color="error">
            {photoError}
          </Text>
        ) : null}
        {permissionDenied ? (
          <Button
            title="Ouvrir les réglages"
            size="sm"
            variant="secondary"
            onPress={() => {
              openSettings();
            }}
          />
        ) : null}
        {errors.photo ? (
          <Text variant="caption" color="error">
            {errors.photo}
          </Text>
        ) : null}
      </View>

      <Input
        label="Date"
        value={dateText}
        onChangeText={text => {
          setDateText(text);
          clearError('date');
        }}
        placeholder="JJ/MM/AAAA"
        keyboardType="numbers-and-punctuation"
        error={errors.date}
      />

      <View style={{ gap: theme.spacing.xs }}>
        <Text variant="label">Note</Text>
        <RatingStars
          rating={rating}
          size="lg"
          onChange={value => {
            setRating(value);
            clearError('rating');
          }}
        />
        {errors.rating ? (
          <Text variant="caption" color="error">
            {errors.rating}
          </Text>
        ) : null}
      </View>

      <Input
        label="Commentaire"
        value={comment}
        onChangeText={setComment}
        placeholder="Comment était le plat ?"
        multiline
      />

      <Button title="Enregistrer l'entrée" fullWidth onPress={handleSubmit} />

      <CameraModal
        visible={isCameraOpen}
        onClose={closeCamera}
        onCapture={handleCapture}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  flexOne: {
    flex: 1,
  },
  suggestion: {
    borderWidth: 1,
  },
  photo: {
    width: '100%',
    height: 180,
  },
});
