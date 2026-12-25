// Jest has no camera: the test calls the last onBarcodeScanned itself.
const scanner = { onBarcodeScanned: null, onError: null };

module.exports = {
  __scanner: scanner,
  useBarcodeScannerOutput: options => {
    scanner.onBarcodeScanned = options.onBarcodeScanned;
    scanner.onError = options.onError;
    return { id: 'mock-barcode-output' };
  },
};
