import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Category, JournalEntry, Recipe } from '../types';

/** Public area: no session. */
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type DiscoverStackParamList = {
  DiscoverHome: undefined;
  Category: { category: Category };
  RecipeDetail: { recipeId: Recipe['id'] };
};

export type MyRecipesStackParamList = {
  MyRecipesList: undefined;
  /** Without `recipeId` the form creates a recipe, with it the form edits it. */
  RecipeForm: { recipeId?: Recipe['id'] } | undefined;
  RecipeDetail: { recipeId: Recipe['id'] };
};

export type JournalStackParamList = {
  JournalList: undefined;
  /** Filled by the Scan modal with popTo (course p.333–336). */
  JournalForm: { scannedRecipeId?: Recipe['id'] } | undefined;
  JournalDetail: { entryId: JournalEntry['id'] };
};

/** Private area: one entry per tab. */
export type AppTabsParamList = {
  Discover: NavigatorScreenParams<DiscoverStackParamList>;
  MyRecipes: NavigatorScreenParams<MyRecipesStackParamList>;
  Shopping: undefined;
  Journal: NavigatorScreenParams<JournalStackParamList>;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  App: NavigatorScreenParams<AppTabsParamList>;
  Profile: undefined;
  /** Opened as a modal above the tabs. */
  Scan: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<AuthStackParamList, T>,
    RootStackScreenProps<keyof RootStackParamList>
  >;

export type AppTabsScreenProps<T extends keyof AppTabsParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<AppTabsParamList, T>,
    RootStackScreenProps<keyof RootStackParamList>
  >;

export type DiscoverStackScreenProps<T extends keyof DiscoverStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<DiscoverStackParamList, T>,
    AppTabsScreenProps<'Discover'>
  >;

export type MyRecipesStackScreenProps<T extends keyof MyRecipesStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<MyRecipesStackParamList, T>,
    AppTabsScreenProps<'MyRecipes'>
  >;

export type JournalStackScreenProps<T extends keyof JournalStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<JournalStackParamList, T>,
    AppTabsScreenProps<'Journal'>
  >;

/** Lets `useNavigation()` know every screen without a generic. */
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
