import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme } from '../hooks/useTheme';
import { ShoppingScreen } from '../screens/ShoppingScreen';
import { DiscoverStack } from './DiscoverStack';
import { JournalStack } from './JournalStack';
import { MyRecipesStack } from './MyRecipesStack';
import type { AppTabsParamList } from './types';

const Tab = createBottomTabNavigator<AppTabsParamList>();

const TABS: Record<keyof AppTabsParamList, { title: string; icon: string }> = {
  Discover: { title: 'Découvrir', icon: '🔍' },
  MyRecipes: { title: 'Mes recettes', icon: '📖' },
  Shopping: { title: 'Courses', icon: '🛒' },
  Journal: { title: 'Carnet', icon: '📝' },
};

function renderTabIcon(icon: string, size: number) {
  return <Text style={{ fontSize: size * 0.8 }}>{icon}</Text>;
}

/** Private area: the four main tabs. */
export function AppTabs(): React.JSX.Element {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        title: TABS[route.name].title,
        tabBarIcon: ({ size }) => renderTabIcon(TABS[route.name].icon, size),
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
        },
      })}
    >
      <Tab.Screen name="Discover" component={DiscoverStack} />
      <Tab.Screen name="MyRecipes" component={MyRecipesStack} />
      <Tab.Screen name="Shopping" component={ShoppingScreen} />
      <Tab.Screen name="Journal" component={JournalStack} />
    </Tab.Navigator>
  );
}
