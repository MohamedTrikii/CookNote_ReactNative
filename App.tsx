import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from './src/context/ThemeContext';
import { useStoresHydrated } from './src/hooks/useStoresHydrated';
import { RootNavigator } from './src/navigation/RootNavigator';

function App(): React.JSX.Element | null {
  const hydrated = useStoresHydrated();

  // Show nothing until the session is restored, to avoid a login screen flash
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
