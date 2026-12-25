import { useAuthStore } from '../store/useAuthStore';
import { useFavoritesCount } from '../store/useFavoritesStore';
import { useAverageRating, useJournalEntries } from '../store/useJournalStore';
import { useRecipesStore } from '../store/useRecipesStore';

export interface ProfileStats {
  favorites: number;
  createdRecipes: number;
  dishesCooked: number;
  /** Null while the journal is empty. */
  averageRating: number | null;
}

/** Statistics of the connected user, all derived from the stores by selectors. */
export function useProfileStats(): ProfileStats {
  const userId = useAuthStore(state => state.user?.id);
  const favorites = useFavoritesCount();
  // A number is returned, so the component only re-renders when it changes
  const createdRecipes = useRecipesStore(state =>
    userId
      ? state.customRecipes.filter(recipe => recipe.createdBy === userId).length
      : 0,
  );
  const dishesCooked = useJournalEntries().length;
  const averageRating = useAverageRating();

  return { favorites, createdRecipes, dishesCooked, averageRating };
}
