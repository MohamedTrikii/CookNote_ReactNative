import { useCallback, useState } from 'react';
import { Linking } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { useCameraPermission } from 'react-native-vision-camera';
import { persistPhotoToDocuments } from '../utils/photoStorage';

/**
 * Documented interface for `usePhotoPicker` shared between Member B and Member A
 * (for RecipeForm F7 and JournalForm F9).
 */
export interface UsePhotoPickerResult {
  /** Opens the system gallery picker and persists the chosen image locally. */
  pickFromGallery: () => Promise<string | null>;
  /** Checks/requests camera permission and opens `CameraModal` when granted. */
  openCamera: () => Promise<void>;
  /** Closes `CameraModal`. */
  closeCamera: () => void;
  /** Persists a captured VisionCamera temp file to the documents directory. */
  handleCameraCapture: (tempFilePath: string) => Promise<string | null>;
  /** Opens OS app settings so the user can grant a denied permission (G7). */
  openSettings: () => Promise<void>;
  /** Whether the camera capture modal is currently open. */
  isCameraOpen: boolean;
  /** True when the user denied camera permission and must enable it in Settings. */
  permissionDenied: boolean;
  /** True while copying/picking an image. */
  loading: boolean;
  /** Last error message, or null. */
  error: string | null;
  /** Clears `error` and `permissionDenied`. */
  clearError: () => void;
}

/**
 * Unified hook for selecting a photo from the gallery (G4) or capturing one
 * with VisionCamera (G3), persisting it in the app documents directory (G5),
 * and handling denied camera permissions (G7).
 */
export function usePhotoPicker(): UsePhotoPickerResult {
  const { hasPermission, canRequestPermission, requestPermission } =
    useCameraPermission();

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
    setPermissionDenied(false);
  }, []);

  const openSettings = useCallback(async () => {
    await Linking.openSettings();
  }, []);

  const openCamera = useCallback(async () => {
    setError(null);
    setPermissionDenied(false);

    if (hasPermission) {
      setIsCameraOpen(true);
      return;
    }

    if (canRequestPermission) {
      const granted = await requestPermission();
      if (granted) {
        setIsCameraOpen(true);
        return;
      }
    }

    setPermissionDenied(true);
    setError(
      "L'accès à la caméra a été refusé. Veuillez l'autoriser dans les réglages.",
    );
  }, [canRequestPermission, hasPermission, requestPermission]);

  const closeCamera = useCallback(() => {
    setIsCameraOpen(false);
  }, []);

  const handleCameraCapture = useCallback(
    async (tempFilePath: string): Promise<string | null> => {
      setLoading(true);
      setError(null);
      try {
        const persistedUri = await persistPhotoToDocuments(tempFilePath);
        setIsCameraOpen(false);
        return persistedUri;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible d'enregistrer la photo.",
        );
        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const pickFromGallery = useCallback(async (): Promise<string | null> => {
    setLoading(true);
    setError(null);

    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.8,
        selectionLimit: 1,
      });

      if (result.didCancel) {
        return null;
      }

      if (result.errorCode) {
        setError(
          result.errorMessage ?? 'Impossible de sélectionner une image.',
        );
        return null;
      }

      const selectedUri = result.assets?.[0]?.uri;
      if (!selectedUri) {
        setError('Aucune image sélectionnée.');
        return null;
      }

      return await persistPhotoToDocuments(selectedUri);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Erreur lors de la sélection de la photo.',
      );
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    pickFromGallery,
    openCamera,
    closeCamera,
    handleCameraCapture,
    openSettings,
    isCameraOpen,
    permissionDenied,
    loading,
    error,
    clearError,
  };
}
