// Fake bootsplash for Jest: there is no native splash screen in tests
module.exports = {
  __esModule: true,
  default: {
    hide: jest.fn(() => Promise.resolve()),
    isVisible: jest.fn(() => false),
  },
};
