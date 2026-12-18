/**
 * A cooking journal entry recording a prepared recipe, photo, rating, and notes.
 */
export interface JournalEntry {
  id: string;
  recipeId: string;
  recipeTitle: string;
  photoUri: string;
  /** ISO 8601 date string of when the recipe was cooked. */
  date: string;
  /** Rating from 1 to 5. */
  rating: number;
  comment: string;
  createdAt: string;
}
