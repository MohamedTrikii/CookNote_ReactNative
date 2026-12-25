import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Camera, useCameraPermission } from 'react-native-vision-camera';
import {
  useBarcodeScannerOutput,
  type Barcode,
  type TargetBarcodeFormat,
} from 'react-native-vision-camera-barcode-scanner';
import { AppLayout, Button, Text } from '../components';
import { useTheme } from '../hooks/useTheme';
import type { RootStackScreenProps } from '../navigation/types';
import { useAuthStore } from '../store/useAuthStore';
import { useRecipesStore } from '../store/useRecipesStore';
import { findRecipeForUser, resolveScannedRecipe } from '../utils/recipeQr';

// Stable array: the scanner output is created again when it changes
const QR_FORMATS: TargetBarcodeFormat[] = ['qr-code'];

/** Scans a cooknote://recipe/{id} QR code and gives the recipe to the journal form. */
export function ScanScreen({
  navigation,
}: RootStackScreenProps<'Scan'>): React.JSX.Element {
  const { theme } = useTheme();
  const { hasPermission, requestPermission } = useCameraPermission();
  const isFocused = useIsFocused();
  const userId = useAuthStore(state => state.user?.id);
  const catalogRecipes = useRecipesStore(state => state.catalogRecipes);
  const customRecipes = useRecipesStore(state => state.customRecipes);
  const [error, setError] = useState<string | null>(null);
  // The scanner sends the same code many times per second: handle it once
  const handled = useRef(false);

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  const onBarcodeScanned = useCallback(
    (barcodes: Barcode[]) => {
      const value = barcodes.find(code => code.rawValue)?.rawValue;
      if (handled.current || !value) {
        return;
      }
      handled.current = true;
      try {
        const recipe = resolveScannedRecipe(value, id =>
          findRecipeForUser(id, catalogRecipes, customRecipes, userId),
        );
        navigation.popTo('App', {
          screen: 'Journal',
          params: {
            screen: 'JournalForm',
            params: { scannedRecipeId: recipe.id },
          },
        });
      } catch (err) {
        // RecipeNotFoundError for an unknown id, Error for another QR code
        setError(err instanceof Error ? err.message : 'QR code illisible.');
      }
    },
    [catalogRecipes, customRecipes, navigation, userId],
  );

  const scannerOutput = useBarcodeScannerOutput({
    barcodeFormats: QR_FORMATS,
    onBarcodeScanned,
    onError: err => setError(err.message),
  });

  const scanAgain = () => {
    setError(null);
    handled.current = false;
  };

  if (!hasPermission) {
    return (
      <AppLayout
        header={{ title: 'Scanner un QR code' }}
        edges={['top', 'bottom', 'left', 'right']}
        padded
        contentStyle={{ gap: theme.spacing.md }}
      >
        <Text color="textSecondary">
          L'accès à la caméra est nécessaire pour scanner le QR code d'une
          recette.
        </Text>
        <Button
          title="Ouvrir les réglages"
          onPress={() => Linking.openSettings()}
        />
        <Button
          title="Fermer"
          variant="outline"
          onPress={() => navigation.goBack()}
        />
      </AppLayout>
    );
  }

  // The camera takes the whole screen: no AppLayout here (course p.335)
  return (
    <View style={styles.container}>
      <Camera
        style={StyleSheet.absoluteFill}
        device="back"
        isActive={isFocused && error === null}
        outputs={[scannerOutput]}
      />
      <View
        style={[
          styles.panel,
          {
            backgroundColor: theme.colors.surface,
            borderRadius: theme.borderRadius.lg,
            padding: theme.spacing.md,
            margin: theme.spacing.md,
            gap: theme.spacing.sm,
          },
        ]}
      >
        {error ? (
          <>
            <Text variant="label" color="error">
              {error}
            </Text>
            <Button title="Scanner un autre QR code" onPress={scanAgain} />
          </>
        ) : (
          <Text>Visez le QR code d'une recette CookNote.</Text>
        )}
        <Button
          title="Fermer"
          variant="outline"
          onPress={() => navigation.goBack()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'flex-end',
  },
  panel: {
    alignSelf: 'stretch',
  },
});
