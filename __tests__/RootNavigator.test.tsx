import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { BottomTabBar } from '@react-navigation/bottom-tabs';
import App from '../App';
import { Button, Header, ProfileButton } from '../src/components';
import { configureRecipeRepository } from '../src/repositories';
import { useAuthStore } from '../src/store/useAuthStore';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

const user = {
  id: 'user-1',
  name: 'Sami',
  email: 'sami@example.com',
  createdAt: '2026-12-20T00:00:00.000Z',
};

let renderer: ReactTestRenderer.ReactTestRenderer;

async function renderApp() {
  await act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
}

const titles = () =>
  renderer.root.findAllByType(Header).map(header => header.props.title);

async function press(title: string) {
  const button = renderer.root
    .findAllByType(Button)
    .find(item => item.props.title === title);
  await act(async () => {
    await button?.props.onPress();
  });
}

describe('RootNavigator (E2)', () => {
  beforeEach(() => {
    configureRecipeRepository({ delayMs: 0 });
    useAuthStore.setState(useAuthStore.getInitialState(), true);
  });

  afterEach(async () => {
    await act(async () => renderer.unmount());
  });

  it('shows the public area without a session', async () => {
    await renderApp();
    expect(titles()).toEqual(['Connexion']);

    await press('Créer un compte');
    expect(titles()).toContain('Inscription');
  });

  it('opens the private area directly when a session exists', async () => {
    useAuthStore.setState({ user });
    await renderApp();

    expect(titles()).toEqual(['Découvrir']);
    for (const label of ['Découvrir', 'Mes recettes', 'Courses', 'Carnet']) {
      const tabLabels = renderer.root
        .findByType(BottomTabBar)
        .findAll(node => node.props.children === label);
      expect(tabLabels.length).toBeGreaterThan(0);
    }
  });

  it('switches area when the session changes', async () => {
    await renderApp();
    await act(async () => {
      useAuthStore.setState({ user });
    });
    expect(titles()).toEqual(['Découvrir']);

    const profileButton = renderer.root.findByType(ProfileButton);
    await act(async () => {
      profileButton.props.onPress();
    });
    await press('Se déconnecter');
    expect(titles()).toEqual(['Connexion']);
  });
});
