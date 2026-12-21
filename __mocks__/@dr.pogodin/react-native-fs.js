module.exports = {
  DocumentDirectoryPath: '/mock/documents',
  exists: jest.fn(async () => true),
  mkdir: jest.fn(async () => undefined),
  copyFile: jest.fn(async () => undefined),
  unlink: jest.fn(async () => undefined),
};
