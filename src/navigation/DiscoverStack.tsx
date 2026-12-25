import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ProfileButton } from '../components';
import { CategoryScreen } from '../screens/CategoryScreen';
import { DiscoverScreen } from '../screens/DiscoverScreen';
import { RecipeDetailScreen } from '../screens/RecipeDetailScreen';
import type { DiscoverStackParamList, DiscoverStackScreenProps } from './types';

const Stack = createNativeStackNavigator<DiscoverStackParamList>();

/** Connects the callbacks of `DiscoverScreen` to the navigation. */
function DiscoverHome({
  navigation,
}: DiscoverStackScreenProps<'DiscoverHome'>): React.JSX.Element {
  return (
    <DiscoverScreen
      onSelectRecipe={recipe =>
        navigation.navigate('RecipeDetail', { recipeId: recipe.id })
      }
      onOpenCategory={category => navigation.navigate('Category', { category })}
      headerRight={
        <ProfileButton onPress={() => navigation.navigate('Profile')} />
      }
    />
  );
}

/** Discover tab: Discover -> Category -> Recipe detail. */
export function DiscoverStack(): React.JSX.Element {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="DiscoverHome" component={DiscoverHome} />
      <Stack.Screen name="Category" component={CategoryScreen} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
    </Stack.Navigator>
  );
}
