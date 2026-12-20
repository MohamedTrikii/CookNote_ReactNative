// Jest n'a pas de code natif : quick-crypto reprend l'API du module crypto
// de Node, qui fait donc le meme calcul pendant les tests.
module.exports = require('crypto');
