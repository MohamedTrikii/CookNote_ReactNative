const React = require('react');
const { View } = require('react-native');

function Camera(props) {
  return React.createElement(View, props, props.children);
}

module.exports = {
  Camera,
  useCameraDevice: () => ({ id: 'mock-back-camera', position: 'back' }),
  useCameraDevices: () => [{ id: 'mock-back-camera', position: 'back' }],
  useCameraPermission: () => ({
    status: 'authorized',
    hasPermission: true,
    canRequestPermission: true,
    requestPermission: jest.fn(async () => true),
  }),
  usePhotoOutput: () => ({
    capturePhoto: jest.fn(async () => ({
      saveToTemporaryFileAsync: jest.fn(async () => '/tmp/mock-photo.jpg'),
      dispose: jest.fn(),
    })),
  }),
  VisionCamera: {
    getCameraPermissionStatus: () => 'authorized',
    requestCameraPermission: async () => 'authorized',
  },
};
