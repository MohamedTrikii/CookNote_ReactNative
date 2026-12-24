import {
  copyFile,
  DocumentDirectoryPath,
  exists,
  mkdir,
  unlink,
} from '@dr.pogodin/react-native-fs';

const PHOTOS_FOLDER_NAME = 'cooknote_photos';

export function getPhotosDirectoryPath(): string {
  return `${DocumentDirectoryPath}/${PHOTOS_FOLDER_NAME}`;
}

function stripFileScheme(uri: string): string {
  return uri.startsWith('file://') ? uri.slice('file://'.length) : uri;
}

function extractExtension(uri: string): string {
  const clean = uri.split('?')[0] ?? uri;
  const dotIndex = clean.lastIndexOf('.');
  if (dotIndex === -1) {
    return 'jpg';
  }
  const ext = clean.slice(dotIndex + 1).toLowerCase();
  return /^[a-z0-9]{2,5}$/.test(ext) ? ext : 'jpg';
}

/**
 * Copies a temporary/cache photo URI into the app's persistent documents
 * directory so it survives app restarts (G5). Returns a `file://` URI.
 */
export async function persistPhotoToDocuments(
  sourceUri: string,
): Promise<string> {
  const trimmed = sourceUri.trim();
  if (!trimmed) {
    throw new Error('URI photo invalide.');
  }

  const photosDir = getPhotosDirectoryPath();
  const dirExists = await exists(photosDir);
  if (!dirExists) {
    await mkdir(photosDir);
  }

  const ext = extractExtension(trimmed);
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const destPath = `${photosDir}/photo-${uniqueSuffix}.${ext}`;

  await copyFile(stripFileScheme(trimmed), destPath);

  return `file://${destPath}`;
}

/**
 * Deletes a previously persisted photo inside the CookNote documents folder.
 */
export async function deletePersistedPhoto(uri: string): Promise<void> {
  const path = stripFileScheme(uri.trim());
  const photosDir = getPhotosDirectoryPath();

  if (!path.startsWith(photosDir)) {
    return;
  }

  const fileExists = await exists(path);
  if (fileExists) {
    await unlink(path);
  }
}
