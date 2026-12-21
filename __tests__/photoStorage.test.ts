import {
  copyFile,
  DocumentDirectoryPath,
  exists,
  mkdir,
  unlink,
} from '@dr.pogodin/react-native-fs';
import {
  deletePersistedPhoto,
  getPhotosDirectoryPath,
  persistPhotoToDocuments,
} from '../src/utils/photoStorage';

jest.mock('@dr.pogodin/react-native-fs', () => ({
  DocumentDirectoryPath: '/mock/documents',
  exists: jest.fn(),
  mkdir: jest.fn(),
  copyFile: jest.fn(),
  unlink: jest.fn(),
}));

describe('photoStorage utilities (G5)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates photos directory if missing and copies file into documents', async () => {
    (exists as jest.Mock).mockResolvedValue(false);
    (mkdir as jest.Mock).mockResolvedValue(undefined);
    (copyFile as jest.Mock).mockResolvedValue(undefined);

    const persisted = await persistPhotoToDocuments(
      'file:///tmp/cache/camera-123.png',
    );

    expect(mkdir).toHaveBeenCalledWith(`${DocumentDirectoryPath}/cooknote_photos`);
    expect(copyFile).toHaveBeenCalledWith(
      '/tmp/cache/camera-123.png',
      expect.stringMatching(
        /^\/mock\/documents\/cooknote_photos\/photo-.*\.png$/,
      ),
    );
    expect(persisted).toMatch(
      /^file:\/\/\/mock\/documents\/cooknote_photos\/photo-.*\.png$/,
    );
  });

  it('throws on empty URI', async () => {
    await expect(persistPhotoToDocuments('   ')).rejects.toThrow();
  });

  it('deletes only files inside the CookNote photos directory', async () => {
    (exists as jest.Mock).mockResolvedValue(true);
    (unlink as jest.Mock).mockResolvedValue(undefined);

    const insidePath = `file://${getPhotosDirectoryPath()}/photo-1.jpg`;
    await deletePersistedPhoto(insidePath);
    expect(unlink).toHaveBeenCalledWith(
      `${getPhotosDirectoryPath()}/photo-1.jpg`,
    );

    jest.clearAllMocks();
    await deletePersistedPhoto('file:///other/folder/photo.jpg');
    expect(unlink).not.toHaveBeenCalled();
  });
});
