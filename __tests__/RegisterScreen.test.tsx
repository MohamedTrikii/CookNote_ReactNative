import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import App from '../App';
import { Button, Header, Input } from '../src/components';
import { RegisterScreen } from '../src/screens/RegisterScreen';
import { AUTH_ERRORS, useAuthStore } from '../src/store/useAuthStore';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

const LABELS = {
  name: 'Nom',
  email: 'Email',
  password: 'Mot de passe',
  confirmation: 'Confirmer le mot de passe',
};

let renderer: ReactTestRenderer.ReactTestRenderer;

// Login stays mounted under Register, so search in this screen only
const screen = () => renderer.root.findByType(RegisterScreen);
const input = (label: string) => screen().findByProps({ label });
const errorsShown = () =>
  screen()
    .findAllByType(Input)
    .map(item => item.props.error)
    .filter(Boolean);

async function press(title: string) {
  await act(async () => {
    await renderer.root
      .findAllByType(Button)
      .find(item => item.props.title === title)
      ?.props.onPress();
  });
}

async function fill(values: Record<keyof typeof LABELS, string>) {
  for (const key of Object.keys(LABELS) as (keyof typeof LABELS)[]) {
    await act(async () => {
      input(LABELS[key]).props.onChangeText(values[key]);
    });
  }
}

const valid = {
  name: 'Sami',
  email: 'Sami@Example.com',
  password: 'motdepasse',
  confirmation: 'motdepasse',
};

describe('RegisterScreen (F1)', () => {
  beforeEach(async () => {
    useAuthStore.setState(useAuthStore.getInitialState(), true);
    await act(async () => {
      renderer = ReactTestRenderer.create(<App />);
    });
    await press('Créer un compte');
  });

  afterEach(async () => {
    await act(async () => renderer.unmount());
  });

  it('shows the error of a field only after leaving it', async () => {
    expect(errorsShown()).toEqual([]);
    await act(async () => {
      input('Email').props.onBlur();
    });
    expect(errorsShown()).toEqual(["L'email est requis."]);
  });

  it('shows every error and creates nothing when the form is empty', async () => {
    await press('Créer mon compte');
    expect(errorsShown()).toHaveLength(4);
    expect(useAuthStore.getState().users).toEqual([]);
  });

  it('creates the account, hides the password and opens the private area', async () => {
    await fill(valid);
    await press('Créer mon compte');

    const { users, user } = useAuthStore.getState();
    expect(user?.email).toBe('sami@example.com');
    expect(users).toHaveLength(1);
    expect(JSON.stringify(users)).not.toContain(valid.password);

    const titles = renderer.root
      .findAllByType(Header)
      .map(header => header.props.title);
    expect(titles).not.toContain('Inscription');
    expect(titles).toContain('Découvrir');
  });

  it('shows a used email under the field until it is changed', async () => {
    await act(async () => {
      await useAuthStore.getState().register(valid);
      await useAuthStore.getState().logout();
    });
    await press('Créer un compte');
    await fill({ ...valid, email: 'sami@example.com' });
    await press('Créer mon compte');

    expect(input('Email').props.error).toBe(AUTH_ERRORS.emailTaken);
    expect(useAuthStore.getState().users).toHaveLength(1);

    await act(async () => {
      input('Email').props.onChangeText('autre@example.com');
    });
    expect(errorsShown()).toEqual([]);
  });
});
