import React from 'react';
import { Linking } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { useCameraPermission } from 'react-native-vision-camera';
import ReactTestRenderer, { act } from 'react-test-renderer';
import {
  usePhotoPicker,
  type UsePhotoPickerResult,
} from '../src/hooks/usePhotoPicker';
import { persistPhotoToDocuments } from '../src/utils/photoStorage';

jest.mock('react-native-vision-camera', () => ({
  useCameraPermission: jest.fn(),
}));

jest.mock('../src/utils/photoStorage', () => ({
  persistPhotoToDocuments: jest.fn(),
}));

function renderHook(): {
  current: () => UsePhotoPickerResult;
  unmount: () => Promise<void>;
} {
  let latest: UsePhotoPickerResult;

  function Harness(): null {
    latest = usePhotoPicker();
    return null;
  }

  let renderer: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    renderer = ReactTestRenderer.create(<Harness />);
  });

  return {
    current: () => latest,
    unmount: async () => {
      await act(async () => renderer.unmount());
    },
  };
}

describe('usePhotoPicker (G3, G4, G5, G7)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useCameraPermission as jest.Mock).mockReturnValue({
      status: 'authorized',
      hasPermission: true,
      canRequestPermission: true,
      requestPermission: jest.fn(async () => true),
    });
  });

  it('picks an image from gallery and persists it to documents', async () => {
    (launchImageLibrary as jest.Mock).mockResolvedValue({
      assets: [{ uri: 'file:///cache/picked.jpg' }],
    });
    (persistPhotoToDocuments as jest.Mock).mockResolvedValue(
      'file:///documents/cooknote_photos/photo-1.jpg',
    );

    const hook = renderHook();
    let uri: string | null = null;

    await act(async () => {
      uri = await hook.current().pickFromGallery();
    });

    expect(uri).toBe('file:///documents/cooknote_photos/photo-1.jpg');
    expect(persistPhotoToDocuments).toHaveBeenCalledWith(
      'file:///cache/picked.jpg',
    );
    expect(hook.current().error).toBeNull();
    await hook.unmount();
  });

  it('returns null without error when gallery selection is cancelled', async () => {
    (launchImageLibrary as jest.Mock).mockResolvedValue({ didCancel: true });

    const hook = renderHook();
    let uri: string | null = 'initial';

    await act(async () => {
      uri = await hook.current().pickFromGallery();
    });

    expect(uri).toBeNull();
    expect(hook.current().error).toBeNull();
    await hook.unmount();
  });

  it('sets error when gallery picker returns an errorCode', async () => {
    (launchImageLibrary as jest.Mock).mockResolvedValue({
      errorCode: 'others',
      errorMessage: 'Erreur galerie',
    });

    const hook = renderHook();

    await act(async () => {
      await hook.current().pickFromGallery();
    });

    expect(hook.current().error).toBe('Erreur galerie');
    await hook.unmount();
  });

  it('opens camera when permission is granted and persists captured photo', async () => {
    (persistPhotoToDocuments as jest.Mock).mockResolvedValue(
      'file:///documents/cooknote_photos/cam-1.jpg',
    );

    const hook = renderHook();

    await act(async () => {
      await hook.current().openCamera();
    });
    expect(hook.current().isCameraOpen).toBe(true);

    let savedUri: string | null = null;
    await act(async () => {
      savedUri = await hook.current().handleCameraCapture('/tmp/cam-1.jpg');
    });

    expect(savedUri).toBe('file:///documents/cooknote_photos/cam-1.jpg');
    expect(hook.current().isCameraOpen).toBe(false);
    await hook.unmount();
  });

  it('sets permissionDenied and opens settings when camera permission is denied', async () => {
    const requestPermission = jest.fn(async () => false);
    const openSettingsSpy = jest
      .spyOn(Linking, 'openSettings')
      .mockResolvedValue(undefined);

    (useCameraPermission as jest.Mock).mockReturnValue({
      status: 'denied',
      hasPermission: false,
      canRequestPermission: false,
      requestPermission,
    });

    const hook = renderHook();

    await act(async () => {
      await hook.current().openCamera();
    });

    expect(hook.current().isCameraOpen).toBe(false);
    expect(hook.current().permissionDenied).toBe(true);
    expect(hook.current().error).toBeTruthy();

    await act(async () => {
      await hook.current().openSettings();
    });
    expect(openSettingsSpy).toHaveBeenCalledTimes(1);

    openSettingsSpy.mockRestore();
    await hook.unmount();
  });
});
