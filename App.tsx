import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import BootSplash from 'react-native-bootsplash';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from './src/context/ThemeContext';
import { useStoresHydrated } from './src/hooks/useStoresHydrated';
import { RootNavigator } from './src/navigation/RootNavigator';

function App(): React.JSX.Element | null {
  const hydrated = useStoresHydrated();

  // Hide the native splash only once every store is restored from MMKV
  useEffect(() => {
    if (hydrated) {
      BootSplash.hide({ fade: true });
    }
  }, [hydrated]);

  // The native splash stays visible while nothing is rendered
  if (!hydrated) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;
