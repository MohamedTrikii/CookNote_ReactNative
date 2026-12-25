import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import BootSplash from 'react-native-bootsplash';
import App from '../App';
import { useStoresHydrated } from '../src/hooks/useStoresHydrated';

jest.mock('react-native-bootsplash');
jest.mock('../src/hooks/useStoresHydrated', () => ({
  useStoresHydrated: jest.fn(),
}));

const mockedHydrated = jest.mocked(useStoresHydrated);
const hide = jest.mocked(BootSplash.hide);

describe('bootsplash (G2)', () => {
  beforeEach(() => {
    hide.mockClear();
  });

  it('keeps the splash while the stores are not restored, then hides it with a fade', async () => {
    mockedHydrated.mockReturnValue(false);
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = ReactTestRenderer.create(<App />);
    });
    expect(renderer.toJSON()).toBeNull();
    expect(hide).not.toHaveBeenCalled();

    mockedHydrated.mockReturnValue(true);
    await act(async () => {
      renderer.update(<App />);
    });
    expect(renderer.toJSON()).not.toBeNull();
    expect(hide).toHaveBeenCalledTimes(1);
    expect(hide).toHaveBeenCalledWith({ fade: true });
  });
});
