import { storage } from '../src/store/storage';
import { AUTH_ERRORS, useAuthStore } from '../src/store/useAuthStore';

const account = {
  name: 'Sami',
  email: 'sami@example.com',
  password: 'motdepasse1',
};

const auth = () => useAuthStore.getState();

describe('useAuthStore (D2)', () => {
  beforeEach(() => {
    useAuthStore.setState(useAuthStore.getInitialState(), true);
    storage.clearAll();
  });

  it('registers an account and opens its session', async () => {
    const pending = auth().register(account);
    expect(auth().status).toBe('loading');
    await pending;

    expect(auth().status).toBe('success');
    expect(auth().user).toMatchObject({ name: 'Sami', email: account.email });
    expect(auth().user).not.toHaveProperty('passwordHash');
  });

  it('never stores the password in clear text', async () => {
    await auth().register(account);
    await auth().register({ ...account, email: 'ines@example.com' });

    expect(storage.getString('auth')).toContain(account.email);
    expect(storage.getString('auth')).not.toContain(account.password);
    // Same password, different salts, so different hashes
    const [first, second] = auth().users;
    expect(first?.passwordHash).not.toBe(second?.passwordHash);
  });

  it('refuses an email that is already used', async () => {
    await auth().register(account);
    await auth().register({ ...account, email: ' SAMI@example.com ' });

    expect(auth().users).toHaveLength(1);
    expect(auth().status).toBe('error');
    expect(auth().error).toBe(AUTH_ERRORS.emailTaken);
  });

  it('ignores a second call while the first one is running', async () => {
    await Promise.all([auth().register(account), auth().register(account)]);

    expect(auth().users).toHaveLength(1);
    expect(auth().status).toBe('success');
  });

  it('logs out, then logs in with the right password', async () => {
    await auth().register(account);
    await auth().logout();
    expect(auth().user).toBeNull();
    expect(auth().users).toHaveLength(1);

    await auth().login(account.email, account.password);
    expect(auth().status).toBe('success');
    expect(auth().user?.email).toBe(account.email);
  });

  it('gives the same error for a wrong password and an unknown email', async () => {
    await auth().register(account);
    await auth().logout();

    await auth().login(account.email, 'mauvais-mdp');
    expect(auth().error).toBe(AUTH_ERRORS.invalidCredentials);
    await auth().login('inconnu@example.com', account.password);
    expect(auth().error).toBe(AUTH_ERRORS.invalidCredentials);
    expect(auth().user).toBeNull();
  });

  it('restores the session, but not the status, after a restart', async () => {
    await auth().register(account);
    const saved = storage.getString('auth') ?? '';

    // Empty memory, then put back what MMKV had saved
    useAuthStore.setState(useAuthStore.getInitialState(), true);
    storage.set('auth', saved);
    await useAuthStore.persist.rehydrate();

    expect(auth().user?.email).toBe(account.email);
    expect(auth().users).toHaveLength(1);
    expect(auth().status).toBe('idle');
  });
});
