import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MyRecipesScreen } from '../screens/MyRecipesScreen';
import { RecipeDetailScreen } from '../screens/RecipeDetailScreen';
import { RecipeFormScreen } from '../screens/RecipeFormScreen';
import type { MyRecipesStackParamList } from './types';

const Stack = createNativeStackNavigator<MyRecipesStackParamList>();

/** My recipes tab: List -> Form -> Recipe detail. */
export function MyRecipesStack(): React.JSX.Element {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MyRecipesList" component={MyRecipesScreen} />
      <Stack.Screen name="RecipeForm" component={RecipeFormScreen} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
    </Stack.Navigator>
  );
}
