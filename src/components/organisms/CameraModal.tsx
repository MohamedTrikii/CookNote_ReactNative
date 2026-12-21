import React, { useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  usePhotoOutput,
  type TargetCameraPosition,
} from 'react-native-vision-camera';
import { useTheme } from '../../hooks/useTheme';
import { Button } from '../atoms/Button';
import { Text } from '../atoms/Text';

export interface CameraModalProps {
  /** Controls modal visibility. */
  visible: boolean;
  /** Called when the user closes the camera without capturing. */
  onClose: () => void;
  /** Called with the temporary file path after a photo is captured. */
  onCapture: (tempFilePath: string) => void | Promise<void>;
}

/**
 * Full-screen camera modal using VisionCamera v5 (G3) with explicit
 * permission-denied fallback and link to device settings (G7).
 */
export function CameraModal({
  visible,
  onClose,
  onCapture,
}: CameraModalProps): React.JSX.Element {
  const { theme } = useTheme();
  const [position, setPosition] = useState<TargetCameraPosition>('back');
  const [capturing, setCapturing] = useState(false);
  const [captureError, setCaptureError] = useState<string | null>(null);

  const { hasPermission, canRequestPermission, requestPermission } =
    useCameraPermission();
  const device = useCameraDevice(position);
  const photoOutput = usePhotoOutput({ qualityPrioritization: 'balanced' });

  const handleTakePhoto = async () => {
    if (capturing) {
      return;
    }
    setCapturing(true);
    setCaptureError(null);

    try {
      const photo = await photoOutput.capturePhoto({ flashMode: 'off' }, {});
      try {
        const tempPath = await photo.saveToTemporaryFileAsync();
        await onCapture(tempPath);
      } finally {
        photo.dispose();
      }
    } catch (err) {
      setCaptureError(
        err instanceof Error
          ? err.message
          : 'Impossible de prendre la photo.',
      );
    } finally {
      setCapturing(false);
    }
  };

  const renderPermissionFallback = () => (
    <View
      style={[
        styles.centered,
        { backgroundColor: theme.colors.background, padding: theme.spacing.lg },
      ]}
    >
      <Text variant="h2" align="center">
        Accès à la caméra requis
      </Text>
      <Text
        variant="body"
        color="textSecondary"
        align="center"
        style={{ marginTop: theme.spacing.sm, marginBottom: theme.spacing.lg }}
      >
        CookNote a besoin de la caméra pour photographier vos recettes et votre
        carnet culinaire.
      </Text>

      <View style={styles.fallbackActions}>
        {canRequestPermission ? (
          <Button
            title="Autoriser la caméra"
            onPress={() => {
              requestPermission();
            }}
          />
        ) : (
          <Button
            title="Ouvrir les réglages"
            onPress={() => {
              Linking.openSettings();
            }}
          />
        )}
        <Button title="Annuler" variant="outline" onPress={onClose} />
      </View>
    </View>
  );

  const renderNoDevice = () => (
    <View
      style={[
        styles.centered,
        { backgroundColor: theme.colors.background, padding: theme.spacing.lg },
      ]}
    >
      <Text variant="h3" align="center">
        Caméra indisponible
      </Text>
      <Text
        variant="bodySmall"
        color="textSecondary"
        align="center"
        style={{ marginTop: theme.spacing.xs, marginBottom: theme.spacing.md }}
      >
        Aucun capteur photo détecté sur cet appareil.
      </Text>
      <Button title="Fermer" variant="outline" onPress={onClose} />
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {!hasPermission ? (
        renderPermissionFallback()
      ) : !device ? (
        renderNoDevice()
      ) : (
        <View style={styles.cameraContainer}>
          <Camera
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={visible && hasPermission}
            outputs={[photoOutput]}
          />

          <View style={styles.topBar}>
            <Button title="Fermer" size="sm" variant="outline" onPress={onClose} />
            <Button
              title={position === 'back' ? 'Caméra avant' : 'Caméra arrière'}
              size="sm"
              variant="outline"
              onPress={() =>
                setPosition(prev => (prev === 'back' ? 'front' : 'back'))
              }
            />
          </View>

          {captureError ? (
            <View
              style={[
                styles.errorBanner,
                {
                  backgroundColor: theme.colors.errorLight,
                  borderRadius: theme.borderRadius.md,
                  padding: theme.spacing.sm,
                },
              ]}
            >
              <Text variant="caption" color="error" align="center">
                {captureError}
              </Text>
            </View>
          ) : null}

          <View style={styles.bottomBar}>
            <Pressable
              onPress={handleTakePhoto}
              disabled={capturing}
              accessibilityRole="button"
              accessibilityLabel="Prendre une photo"
              style={({ pressed }) => [
                styles.shutterButton,
                {
                  borderColor: theme.colors.textInverse,
                  opacity: pressed || capturing ? 0.7 : 1,
                },
              ]}
            >
              {capturing ? (
                <ActivityIndicator color={theme.colors.textInverse} />
              ) : (
                <View
                  style={[
                    styles.shutterInner,
                    { backgroundColor: theme.colors.textInverse },
                  ]}
                />
              )}
            </Pressable>
          </View>
        </View>
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackActions: {
    width: '100%',
    gap: 12,
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 48,
    paddingHorizontal: 16,
  },
  errorBanner: {
    marginHorizontal: 16,
  },
  bottomBar: {
    alignItems: 'center',
    paddingBottom: 40,
  },
  shutterButton: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
  },
});
