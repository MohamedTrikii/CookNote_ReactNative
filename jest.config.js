module.exports = {
  preset: '@react-native/jest-preset',
  // Ces librairies sont publiees en modules ES : Babel doit les transformer pour Jest
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native(-.*)?|@react-native(-community)?|@react-navigation)/)',
  ],
};
