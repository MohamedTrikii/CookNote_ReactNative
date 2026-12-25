import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import {
  AppLayout,
  Badge,
  Button,
  CameraModal,
  Input,
  Text,
} from '../components';
import { usePhotoPicker } from '../hooks/usePhotoPicker';
import { useTheme } from '../hooks/useTheme';
import type { MyRecipesStackScreenProps } from '../navigation/types';
import { useAuthStore } from '../store/useAuthStore';
import { useRecipesStore } from '../store/useRecipesStore';
import {
  CATEGORIES,
  DIFFICULTIES,
  type Category,
  type Difficulty,
  type RecipeInput,
} from '../types';
import { validateRecipeInput } from '../utils/validators';

interface IngredientDraft {
  id: string;
  name: string;
  quantityText: string;
  unit: string;
}

const DEFAULT_RECIPE_IMAGE =
  'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800';

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Facile',
  medium: 'Moyen',
  hard: 'Difficile',
};

function createEmptyIngredient(index: number): IngredientDraft {
  return {
    id: `ing-${Date.now()}-${index}`,
    name: '',
    quantityText: '',
    unit: 'g',
  };
}

/**
 * Controlled recipe creation and editing screen (F7) with dynamic
 * ingredients/steps, photo picker (camera & gallery), and validation.
 */
export function RecipeFormScreen({
  route,
  navigation,
}: MyRecipesStackScreenProps<'RecipeForm'>): React.JSX.Element {
  const recipeId = route.params?.recipeId;
  const { theme } = useTheme();
  const userId = useAuthStore(state => state.user?.id);

  const existingRecipe = useRecipesStore(state =>
    recipeId ? state.getRecipeById(recipeId, userId) : undefined,
  );
  const createRecipe = useRecipesStore(state => state.createRecipe);
  const updateRecipe = useRecipesStore(state => state.updateRecipe);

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

  const isEditing = Boolean(recipeId && existingRecipe);

  const [title, setTitle] = useState(existingRecipe?.title ?? '');
  const [description, setDescription] = useState(
    existingRecipe?.description ?? '',
  );
  const [category, setCategory] = useState<Category>(
    existingRecipe?.category ?? 'Plat',
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(
    existingRecipe?.difficulty ?? 'easy',
  );
  const [prepTimeText, setPrepTimeText] = useState(
    existingRecipe ? String(existingRecipe.prepTime) : '15',
  );
  const [cookTimeText, setCookTimeText] = useState(
    existingRecipe ? String(existingRecipe.cookTime) : '20',
  );
  const [servingsText, setServingsText] = useState(
    existingRecipe ? String(existingRecipe.servings) : '4',
  );
  const [imageUri, setImageUri] = useState(existingRecipe?.imageUri ?? '');

  const [ingredients, setIngredients] = useState<IngredientDraft[]>(() =>
    existingRecipe
      ? existingRecipe.ingredients.map((ing, index) => ({
          id: ing.id ?? `ing-init-${index}`,
          name: ing.name,
          quantityText: String(ing.quantity),
          unit: ing.unit,
        }))
      : [createEmptyIngredient(0)],
  );

  const [steps, setSteps] = useState<string[]>(() =>
    existingRecipe && existingRecipe.steps.length > 0
      ? [...existingRecipe.steps]
      : [''],
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handlePickGallery = async () => {
    const uri = await pickFromGallery();
    if (uri) {
      setImageUri(uri);
    }
  };

  const handleCapture = async (tempPath: string) => {
    const uri = await handleCameraCapture(tempPath);
    if (uri) {
      setImageUri(uri);
    }
  };

  const updateIngredientField = (
    id: string,
    field: keyof Omit<IngredientDraft, 'id'>,
    value: string,
  ) => {
    setIngredients(prev =>
      prev.map(item => (item.id === id ? { ...item, [field]: value } : item)),
    );
  };

  const removeIngredient = (id: string) => {
    setIngredients(prev =>
      prev.length > 1 ? prev.filter(item => item.id !== id) : prev,
    );
  };

  const updateStep = (index: number, value: string) => {
    setSteps(prev => prev.map((step, i) => (i === index ? value : step)));
  };

  const removeStep = (index: number) => {
    setSteps(prev =>
      prev.length > 1 ? prev.filter((_, i) => i !== index) : prev,
    );
  };

  const handleSubmit = () => {
    if (!userId) {
      setErrors({ form: 'Vous devez être connecté pour enregistrer.' });
      return;
    }

    const payload: RecipeInput = {
      title: title.trim(),
      description: description.trim(),
      category,
      difficulty,
      prepTime: Number(prepTimeText),
      cookTime: Number(cookTimeText),
      servings: Number(servingsText),
      ingredients: ingredients.map(item => ({
        name: item.name.trim(),
        quantity: Number(item.quantityText.replace(',', '.')),
        unit: item.unit.trim(),
      })),
      steps: steps.map(step => step.trim()),
      imageUri: imageUri.trim() || DEFAULT_RECIPE_IMAGE,
    };

    const validation = validateRecipeInput(payload);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});

    const saved =
      isEditing && recipeId
        ? updateRecipe(recipeId, payload, userId)
        : createRecipe(payload, userId);

    navigation.replace('RecipeDetail', { recipeId: saved.id });
  };

  return (
    <AppLayout
      scrollable
      padded
      header={{
        title: isEditing ? 'Modifier la recette' : 'Nouvelle recette',
        showBack: true,
        onBack: () => navigation.goBack(),
      }}
      contentStyle={{ gap: theme.spacing.md, paddingBottom: theme.spacing.xl }}
    >
      <View style={{ gap: theme.spacing.sm }}>
        <Text variant="label">Photo de la recette</Text>
        {imageUri ? (
          <Image
            source={{ uri: imageUri }}
            style={[
              styles.previewImage,
              {
                borderRadius: theme.borderRadius.md,
                backgroundColor: theme.colors.surfaceElevated,
              },
            ]}
            resizeMode="cover"
          />
        ) : (
          <View
            style={[
              styles.imagePlaceholder,
              {
                borderColor: theme.colors.border,
                backgroundColor: theme.colors.surface,
                borderRadius: theme.borderRadius.md,
              },
            ]}
          >
            <Text variant="bodySmall" color="textMuted">
              Aucune photo sélectionnée
            </Text>
          </View>
        )}

        <View style={styles.photoActions}>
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
          <View style={{ gap: theme.spacing.xs }}>
            <Text variant="caption" color="error">
              {photoError}
            </Text>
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
          </View>
        ) : null}
      </View>

      <Input
        label="Titre"
        value={title}
        onChangeText={setTitle}
        placeholder="Ex : Tarte aux pommes maison"
        error={errors.title}
      />

      <Input
        label="Description"
        value={description}
        onChangeText={setDescription}
        placeholder="Décrivez votre recette en quelques mots..."
        multiline
        error={errors.description}
      />

      <View style={{ gap: theme.spacing.xs }}>
        <Text variant="label">Catégorie</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {CATEGORIES.map(item => (
            <Pressable key={item} onPress={() => setCategory(item)}>
              <Badge
                label={item}
                variant={category === item ? 'primary' : 'neutral'}
              />
            </Pressable>
          ))}
        </ScrollView>
        {errors.category ? (
          <Text variant="caption" color="error">
            {errors.category}
          </Text>
        ) : null}
      </View>

      <View style={{ gap: theme.spacing.xs }}>
        <Text variant="label">Difficulté</Text>
        <View style={styles.chipsRow}>
          {DIFFICULTIES.map(item => (
            <Pressable key={item} onPress={() => setDifficulty(item)}>
              <Badge
                label={DIFFICULTY_LABELS[item]}
                variant={difficulty === item ? 'secondary' : 'neutral'}
              />
            </Pressable>
          ))}
        </View>
        {errors.difficulty ? (
          <Text variant="caption" color="error">
            {errors.difficulty}
          </Text>
        ) : null}
      </View>

      <View style={styles.numbersRow}>
        <Input
          label="Prép. (min)"
          value={prepTimeText}
          onChangeText={setPrepTimeText}
          keyboardType="numeric"
          error={errors.prepTime}
          containerStyle={styles.flexOne}
        />
        <Input
          label="Cuisson (min)"
          value={cookTimeText}
          onChangeText={setCookTimeText}
          keyboardType="numeric"
          error={errors.cookTime}
          containerStyle={styles.flexOne}
        />
        <Input
          label="Portions"
          value={servingsText}
          onChangeText={setServingsText}
          keyboardType="numeric"
          error={errors.servings}
          containerStyle={styles.flexOne}
        />
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <View style={styles.sectionHeader}>
          <Text variant="h3">Ingrédients</Text>
          <Button
            title="+ Ajouter"
            size="sm"
            variant="ghost"
            onPress={() =>
              setIngredients(prev => [
                ...prev,
                createEmptyIngredient(prev.length),
              ])
            }
          />
        </View>

        {ingredients.map((item, index) => (
          <View
            key={item.id}
            style={[
              styles.dynamicCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.borderRadius.md,
                padding: theme.spacing.sm,
                gap: theme.spacing.sm,
              },
            ]}
          >
            <View style={styles.sectionHeader}>
              <Text variant="caption" color="textSecondary">
                Ingrédient {index + 1}
              </Text>
              {ingredients.length > 1 ? (
                <Pressable onPress={() => removeIngredient(item.id)} hitSlop={8}>
                  <Text variant="caption" color="error">
                    Supprimer
                  </Text>
                </Pressable>
              ) : null}
            </View>

            <Input
              value={item.name}
              onChangeText={text => updateIngredientField(item.id, 'name', text)}
              placeholder="Nom (ex : Farine)"
            />

            <View style={styles.numbersRow}>
              <Input
                value={item.quantityText}
                onChangeText={text =>
                  updateIngredientField(item.id, 'quantityText', text)
                }
                placeholder="Quantité"
                keyboardType="decimal-pad"
                containerStyle={styles.flexOne}
              />
              <Input
                value={item.unit}
                onChangeText={text =>
                  updateIngredientField(item.id, 'unit', text)
                }
                placeholder="Unité (g, ml...)"
                containerStyle={styles.flexOne}
              />
            </View>
          </View>
        ))}

        {errors.ingredients ? (
          <Text variant="caption" color="error">
            {errors.ingredients}
          </Text>
        ) : null}
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <View style={styles.sectionHeader}>
          <Text variant="h3">Étapes</Text>
          <Button
            title="+ Ajouter"
            size="sm"
            variant="ghost"
            onPress={() => setSteps(prev => [...prev, ''])}
          />
        </View>

        {steps.map((step, index) => (
          <View
            key={`step-${index}`}
            style={[
              styles.dynamicCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.borderRadius.md,
                padding: theme.spacing.sm,
                gap: theme.spacing.xs,
              },
            ]}
          >
            <View style={styles.sectionHeader}>
              <Text variant="caption" color="textSecondary">
                Étape {index + 1}
              </Text>
              {steps.length > 1 ? (
                <Pressable onPress={() => removeStep(index)} hitSlop={8}>
                  <Text variant="caption" color="error">
                    Supprimer
                  </Text>
                </Pressable>
              ) : null}
            </View>
            <Input
              value={step}
              onChangeText={text => updateStep(index, text)}
              placeholder={`Décrivez l'étape ${index + 1}...`}
              multiline
            />
          </View>
        ))}

        {errors.steps ? (
          <Text variant="caption" color="error">
            {errors.steps}
          </Text>
        ) : null}
      </View>

      {errors.form ? (
        <Text variant="caption" color="error" align="center">
          {errors.form}
        </Text>
      ) : null}

      <Button
        title={isEditing ? 'Enregistrer les modifications' : 'Créer la recette'}
        fullWidth
        onPress={handleSubmit}
      />

      <CameraModal
        visible={isCameraOpen}
        onClose={closeCamera}
        onCapture={handleCapture}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  previewImage: {
    width: '100%',
    height: 180,
  },
  imagePlaceholder: {
    height: 120,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoActions: {
    flexDirection: 'row',
    gap: 12,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  numbersRow: {
    flexDirection: 'row',
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dynamicCard: {
    borderWidth: 1,
  },
  flexOne: {
    flex: 1,
  },
});
