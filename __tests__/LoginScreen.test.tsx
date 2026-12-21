import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import App from '../App';
import { Button, Header } from '../src/components';
import { configureRecipeRepository } from '../src/repositories';
import { LoginScreen } from '../src/screens/LoginScreen';
import { AUTH_ERRORS, useAuthStore } from '../src/store/useAuthStore';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

const account = {
  name: 'Sami',
  email: 'sami@example.com',
  password: 'motdepasse',
};

let renderer: ReactTestRenderer.ReactTestRenderer;

const login = () => renderer.root.findByType(LoginScreen);
const input = (label: string) => login().findByProps({ label });
const showsText = (text: string) =>
  login().findAll(node => node.props.children === text).length > 0;
const titles = () =>
  renderer.root.findAllByType(Header).map(header => header.props.title);

async function run(action: () => unknown) {
  await act(async () => {
    await action();
  });
}

const press = (title: string) =>
  run(() =>
    login()
      .findAllByType(Button)
      .find(item => item.props.title === title)
      ?.props.onPress(),
  );

async function submit(email: string, password: string) {
  await run(() => input('Email').props.onChangeText(email));
  await run(() => input('Mot de passe').props.onChangeText(password));
  await press('Se connecter');
}

describe('LoginScreen (F2)', () => {
  beforeEach(async () => {
    configureRecipeRepository({ delayMs: 0 });
    useAuthStore.setState(useAuthStore.getInitialState(), true);
    await useAuthStore.getState().register(account);
    await useAuthStore.getState().logout();
    await run(() => {
      renderer = ReactTestRenderer.create(<App />);
    });
  });

  afterEach(async () => {
    await run(() => renderer.unmount());
  });

  it('opens the private area with the right account', async () => {
    await submit(' Sami@Example.com ', account.password);
    expect(useAuthStore.getState().user?.name).toBe('Sami');
    expect(titles()).toEqual(['Découvrir']);
  });

  it('shows the same message for a wrong password and an unknown email', async () => {
    await submit(account.email, 'mauvaismotdepasse');
    expect(showsText(AUTH_ERRORS.invalidCredentials)).toBe(true);

    // Typing again clears the message
    await run(() => input('Email').props.onChangeText('inconnu@example.com'));
    expect(showsText(AUTH_ERRORS.invalidCredentials)).toBe(false);

    await press('Se connecter');
    expect(showsText(AUTH_ERRORS.invalidCredentials)).toBe(true);
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('asks for both fields', async () => {
    await press('Se connecter');
    expect(input('Email').props.error).toBe("L'email est requis.");
    expect(input('Mot de passe').props.error).toBe(
      'Le mot de passe est requis.',
    );
    expect(useAuthStore.getState().status).toBe('idle');
  });

  it('shows and hides the password', async () => {
    const toggle = (label: string) =>
      run(() =>
        login()
          .findAllByProps({ accessibilityLabel: label })[0]
          ?.props.onPress(),
      );

    expect(input('Mot de passe').props.secureTextEntry).toBe(true);
    await toggle('Afficher le mot de passe');
    expect(input('Mot de passe').props.secureTextEntry).toBe(false);
    await toggle('Masquer le mot de passe');
    expect(input('Mot de passe').props.secureTextEntry).toBe(true);
  });

  it('does not show an error left by the Register screen', async () => {
    await press('Créer un compte');
    await run(() =>
      useAuthStore.setState({ status: 'error', error: AUTH_ERRORS.emailTaken }),
    );
    const back = renderer.root
      .findAllByType(Header)
      .find(header => header.props.title === 'Inscription');
    await run(() => back?.props.onBack());
    expect(showsText(AUTH_ERRORS.emailTaken)).toBe(false);
  });
});
