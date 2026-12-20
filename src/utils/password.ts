import { pbkdf2, randomBytes } from 'react-native-quick-crypto';

const ITERATIONS = 210000;
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;

function deriveKey(
  password: string,
  salt: string,
  iterations: number,
): Promise<string> {
  return new Promise((resolve, reject) => {
    pbkdf2(password, salt, iterations, KEY_LENGTH, 'sha512', (error, key) => {
      if (error || !key) {
        reject(error ?? new Error('Password hashing failed.'));
        return;
      }
      resolve(key.toString('hex'));
    });
  });
}

/**
 * Hashes a password with a random salt, so equal passwords give different hashes.
 * Result format: `iterations:salt:hash`.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH).toString('hex');
  const hash = await deriveKey(password, salt, ITERATIONS);
  return `${ITERATIONS}:${salt}:${hash}`;
}

/**
 * Hashes the typed password with the stored salt and compares both hashes.
 */
export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const [iterations, salt, hash] = storedHash.split(':');
  if (!iterations || !salt || !hash) {
    return false;
  }

  const candidate = await deriveKey(password, salt, Number(iterations));
  return candidate === hash;
}
